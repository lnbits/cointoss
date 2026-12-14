import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createRequire} from 'node:module'
import {setTimeout as delay} from 'node:timers/promises'

const {
  BASE_URL: base,
  ADMIN_TOKEN: owner,
  LNBITS_CORE_PATH: core,
  BENEFICIARY,
  COINFLIP_SOURCE
} = process.env
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
const {chromium} = createRequire(core + '/package.json')('playwright')
const api = '/api/v1/ext/cointoss'
async function http(path, method = 'GET', body, token = owner, key = null) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? {Authorization: 'Bearer ' + token} : {}),
      ...(key ? {'X-Api-Key': key} : {})
    },
    body: JSON.stringify(body)
  })
  assert.ok(
    res.ok,
    method +
      ' ' +
      path +
      ' ' +
      res.status +
      ' ' +
      (res.ok ? '' : (await res.text()).slice(0, 200))
  )
  return res.json()
}
async function call(path, method, body, token, ok = true) {
  const res = await http(api + path, method, body, token)
  assert.equal(res.ok, ok, path + ': ' + (res.error || 'invalid response'))
  return res.data
}
const password = randomUUID()
await http('/users/api/v1/user', 'POST', {
  username: 'game_guest',
  password,
  password_repeat: password
})
const {access_token: visitor} = await http(
  '/api/v1/auth',
  'POST',
  {username: 'game_guest', password},
  null
)
await http('/api/v1/extension/cointoss/enable', 'PUT', undefined, visitor)
const guestWallet = (await http('/api/v1/auth', 'GET', undefined, visitor))
  .wallets[0]
await http('/users/api/v1/balance', 'PUT', {id: guestWallet.id, amount: 20000})
const pay = bolt11 =>
  http(
    '/api/v1/payments',
    'POST',
    {out: true, bolt11},
    null,
    guestWallet.adminkey
  )
const wallet = (await http('/api/v1/auth')).wallets.find(
  w => w.id !== BENEFICIARY
)
const total = async () =>
  (await http('/api/v1/auth')).wallets.find(w => w.id === BENEFICIARY)
    .balance_msat
const options = {
  wallet_id: wallet.id,
  max_players: 5,
  max_bet: 1000,
  enabled: true,
  haircut: 5
}
assert.ok(!(await fetch(base + api + '/settings')).ok)
await call('/settings', 'POST', options, visitor, false)
const s = await call('/settings', 'POST', options)
assert.equal(
  (await call('/settings', 'GET', undefined, visitor)).settings,
  null
)
const newGame = {
  settings_id: s.id,
  number_of_players: 2,
  buy_in: 1000,
  name: 'Heads or tails'
}
await call('/games', 'POST', newGame, visitor, false)
await call('/games', 'POST', {...newGame, buy_in: 1001}, owner, false)
const game = await call('/games', 'POST', newGame)
const path = '/games/' + game.id
const view = () => call(path + '?settings_id=' + s.id, 'GET', undefined, null)
assert.ok(!('wallet' in (await view())))
const join = i =>
  call(
    path + '/join',
    'POST',
    {settings_id: s.id, ln_address: 'player' + i + '@example.org'},
    null
  )
await call(
  path + '/join',
  'POST',
  {settings_id: 'other', ln_address: 'p@example.org'},
  null,
  false
)
const entries = await Promise.all([join(1), join(2), join(3)])
assert.equal(new Set(entries.map(e => e.payment_hash)).size, 3)
const status = (e, ok = true) =>
  call(
    path + '/status',
    'POST',
    {settings_id: s.id, payment_hash: e.payment_hash, receipt: e.receipt},
    null,
    ok
  )
await status({...entries[0], receipt: 'wrong'}, false)
assert.equal((await status(entries[0])).status, 'pending')
await pay(entries[0].payment_request)
assert.equal((await status(entries[0])).status, 'paid')
await pay(entries[1].payment_request)
const first = await status(entries[1])
assert.equal(first.payment, 'awaiting_invoice')
assert.equal(await total(), 0)
const waiting = (await call('/settings')).payouts[0]
await call('/reconcile', 'POST', {id: waiting.id}, visitor, false)
const {resume} = await call('/reconcile', 'POST', {id: waiting.id})
assert.ok(resume)
await http(
  '/api/v1/extension/cointoss/permissions/background-payment',
  'POST',
  {
    wallet_id: wallet.id,
    max_amount: 5000,
    destination_policy: 'external_allowed'
  }
)
const results = await Promise.all([
  status(entries[0]),
  status(entries[1]),
  call(path + '/status', 'POST', resume, null)
])
results.pop()
assert.deepEqual(results.map(r => r.status).sort(), ['lost', 'won'])
assert.equal(results[0].winner, results[1].winner)
assert.equal(results[0].payment, 'paid')
assert.equal(await total(), 1902000)
await pay(entries[2].payment_request)
assert.equal((await status(entries[2])).status, 'refund')
assert.equal((await status(entries[2])).status, 'refund')
assert.equal(await total(), 2852000)
assert.equal((await call('/settings')).payouts.length, 3)
assert.equal(
  (await call('/settings', undefined, undefined, visitor)).payouts.length,
  0
)
assert.equal((await view()).completed, true)
console.log(
  'PASS isolated owners, settlement, grants, winner, tribute, duplicate status and late refund'
)

let original
if (COINFLIP_SOURCE) {
  const req = (url, method, body) =>
    http('/coinflip/api/v1/coinflip' + url, method, body, null, wallet.adminkey)
  const settings = await req('/settings')
  await req('/settings', 'PUT', {...settings, ...options})
  const id = await req('', 'POST', {...newGame, settings_id: settings.id})
  original = '/coinflip/coinflip/' + settings.id + '/' + id
}
const browser = await chromium.launch()
try {
  for (const [width, height, dark] of [
    [1440, 960, false],
    [390, 844, true]
  ]) {
    for (const legacy of original ? [true, false] : [false]) {
      const context = await browser.newContext({viewport: {width, height}})
      const errors = []
      const page = await context.newPage()
      page.setDefaultTimeout(11000)
      page.on('pageerror', err => errors.push(err.message))
      page.on('console', m => {
        if (m.type() === 'error' || /content security policy/i.test(m.text()))
          errors.push(m.text())
      })
      await page.addInitScript(() => {
        if (window === window.top)
          localStorage.setItem('lnbits.disclaimerShown', 'true')
      })
      await context.addCookies([
        {name: 'cookie_access_token', value: owner, url: base},
        {name: 'is_lnbits_user_authorized', value: 'true', url: base}
      ])
      const name = (legacy ? 'original' : 'cointoss') + '-' + width
      try {
        await page.goto(
          base + (legacy ? '/coinflip/' : '/ext/cointoss') + '?dark=' + dark
        )
        const ui = legacy
          ? page
          : page.frameLocator('iframe.wasm-extension-frame')
        const create = ui.getByRole('button', {name: 'Create coinflip game'})
        await create.waitFor()
        await ui
          .locator(dark ? 'body.body--dark' : 'body.body--light')
          .waitFor()
        await page.screenshot({path: 'dist/' + name + '-admin.png'})
        await create.click()
        await ui.getByLabel('Title *').fill(newGame.name)
        await delay(400)
        await page.screenshot({path: 'dist/' + name + '-dialog.png'})
        let fresh
        if (legacy)
          await ui.getByRole('button', {name: 'Cancel', exact: true}).click()
        else {
          const created = page.waitForResponse(
            r => r.url().endsWith('/games') && r.request().method() === 'POST'
          )
          await ui
            .getByRole('button', {name: 'Create coinflip', exact: true})
            .click()
          fresh = (await (await created).json()).data
          assert.equal(fresh.buy_in, 1000)
          await ui.getByLabel('Coinflip link').waitFor()
        }
        await context.clearCookies()
        const route = legacy
          ? original
          : '/ext/cointoss/' + s.id + '/' + fresh.id
        await page.goto(base + route + '?dark=' + dark)
        await ui.getByText(newGame.name, {exact: true}).waitFor()
        await ui.getByLabel('Your LNadress').fill('reader@example.org')
        await delay(400)
        await page.screenshot({path: 'dist/' + name + '-public.png'})
        if (!legacy) {
          const button = ui.getByRole('button', {name: 'Join Coinflip'})
          const close = ui.getByRole('button', {name: 'Close', exact: true})
          const qr = ui.locator('canvas').first()
          let issued = 0
          page.on('request', r => {
            if (r.url().endsWith('/join')) issued++
          })
          async function newEntry() {
            const invoice = page.waitForResponse(
              r => r.url().endsWith('/join') && r.request().method() === 'POST'
            )
            const socket = page.waitForEvent('websocket', ws =>
              ws.url().includes('/payments/ws/')
            )
            await button.click()
            const response = await invoice
            const {data} = await response.json()
            await qr.waitFor()
            await socket
            return {
              ...data,
              address: response.request().postDataJSON().ln_address
            }
          }

          // Delay a reply from the original ticket until another address is
          // displayed. Simulate an interrupted status check on the new one.
          const release = Promise.withResolvers()
          let delayedFirst = false
          let interrupted = false
          const delayed = page.waitForRequest(r => r.url().endsWith('/status'))
          await page.route('**/status', async route => {
            if (!delayedFirst) {
              delayedFirst = true
              const reply = await route.fetch()
              await release.promise
              await route.fulfill({
                response: reply,
                json: {ok: true, data: {status: 'failed'}}
              })
            } else if (!interrupted) {
              interrupted = true
              await route.fulfill({
                json: {ok: false, error: 'Temporary status failure.'}
              })
            } else await route.continue()
          })
          const locked = Promise.withResolvers()
          await page.route(
            '**/join',
            async route => {
              locked.resolve(await ui.getByLabel('Your LNadress').isDisabled())
              await route.continue()
            },
            {times: 1}
          )
          const first = await newEntry()
          assert.equal(await locked.promise, true)
          await delay(400)
          await page.screenshot({path: 'dist/' + name + '-invoice.png'})
          await close.click()
          await qr.waitFor({state: 'hidden'})
          await button.click()
          await qr.waitFor()
          assert.equal(issued, 1)
          await close.click()
          await qr.waitFor({state: 'hidden'})
          const staleRequest = await delayed
          assert.equal(
            staleRequest.postDataJSON().payment_hash,
            first.payment_hash
          )
          await ui.getByLabel('Your LNadress').fill('changed@example.org')
          const next = await newEntry()
          assert.equal(next.address, 'changed@example.org')
          assert.notEqual(next.payment_hash, first.payment_hash)
          release.resolve()
          await page
            .getByText('Temporary status failure.', {exact: true})
            .waitFor()
          assert.ok(await qr.isVisible())
          // The next poll must succeed even without a payment socket event.
          await page.waitForResponse(
            r =>
              r.url().endsWith('/status') &&
              r.request().postDataJSON().payment_hash === next.payment_hash
          )
          await pay(next.payment_request)
          await page.getByText(/Invoice Paid!/).waitFor()
          await qr.waitFor({state: 'hidden'})
          const final = await newEntry()
          assert.equal(issued, 3)
          assert.equal(final.address, next.address)
          assert.notEqual(final.payment_hash, next.payment_hash)
          await pay(final.payment_request)
          await ui.getByText('Game Complete', {exact: true}).waitFor()
          assert.deepEqual(errors, [])
        }
        console.log('PASS', name)
      } catch (e) {
        console.error(errors)
        await page.screenshot({path: 'dist/' + name + '-error.png'})
        throw e
      } finally {
        await context.close()
      }
    }
  }
} finally {
  await browser.close()
}
