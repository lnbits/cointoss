const {call, connect, request, followTheme} = window.cointossBridge
const notify = (message, level = 'positive') =>
  request({action: 'ui.notify', level, message})
const report = error => notify(error.message || 'Request failed.', 'negative')
const gameForm = () => ({
  show: false,
  data: {title: '', number_of_players: 2, buy_in: 1000}
})
const app = Vue.createApp({
  render,
  data: () => ({
    ready: false,
    isPublic: false,
    busy: false,
    wallets: [],
    coinflipSettings: {},
    formDialogCoinflip: gameForm(),
    link: '',
    activeGame: false,
    gameComplete: false,
    coinflip: {},
    coinflipHaircut: 0,
    gameId: '',
    settingsId: '',
    coinflipWinner: '',
    lnaddress: '',
    qr: {show: false},
    timer: null,
    checking: false,
    statusError: false,
    payouts: [],
    offset: 0
  }),
  async mounted() {
    try {
      await followTheme()
      const ctx = await request({action: 'context'})
      this.isPublic = ctx.public
      if (ctx.public) {
        this.gameId = ctx.routeParams.game
        this.settingsId = ctx.routeParams.settings
        this.link =
          location.origin +
          '/ext/cointoss/' +
          this.settingsId +
          '/' +
          this.gameId
        await this.getGame()
        const port = await connect()
        port.addEventListener('message', ({data}) => {
          if (
            data.type === 'lnbits-extension:event' &&
            data.event === 'payment.settled' &&
            data.paymentHash === this.qr.payment_hash
          )
            this.check()
        })
        this.timer = setInterval(() => this.check(), 3000)
      } else await this.load(0)
      this.ready = true
    } catch (error) {
      report(error)
    }
  },
  beforeUnmount() {
    clearInterval(this.timer)
  },
  methods: {
    async load(offset) {
      const res = await call('/settings?offset=' + offset)
      this.wallets = res.wallets
      this.coinflipSettings = res.settings || {
        enabled: false,
        id: '',
        max_players: 5,
        max_bet: 100,
        haircut: 0,
        wallet_id: res.wallets[0]?.value
      }
      if (!res.payouts.length && offset > 0) return
      this.payouts = res.payouts
      this.offset = offset
    },
    async refresh(p) {
      try {
        const result = await call('/reconcile', 'POST', {id: p.id})
        if (result.resume)
          await call('/games/' + result.game + '/status', 'POST', result.resume)
        await this.load(this.offset)
      } catch (error) {
        report(error)
      }
    },
    async saveCoinflipSettings() {
      if (this.busy) return
      this.busy = true
      try {
        const s = this.coinflipSettings
        if (s.enabled) {
          const permission = await request({
            action: 'permissions.request_background_payment',
            grant: {
              walletId: s.wallet_id,
              maxAmount: s.max_players * s.max_bet,
              destinationPolicy: 'external_allowed'
            }
          })
          if (!permission.approved)
            throw new Error(
              'Approve the wallet grant before enabling paid games.'
            )
        }
        this.coinflipSettings = await call(
          '/settings',
          s.id ? 'PUT' : 'POST',
          s
        )
        await notify('Coinflip settings saved!')
      } catch (error) {
        await this.load(0)
        report(error)
      } finally {
        this.busy = false
      }
    },
    closeFormDialog() {
      this.formDialogCoinflip = gameForm()
    },
    openDocs() {
      request({
        action: 'navigation.open_new_tab',
        url: location.origin + '/docs#/cointoss'
      }).catch(report)
    },
    async createGame() {
      if (this.busy) return
      this.busy = true
      try {
        const s = this.coinflipSettings
        const data = this.formDialogCoinflip.data
        const game = await call('/games', 'POST', {
          name: data.title,
          settings_id: s.id,
          number_of_players: data.number_of_players,
          buy_in: data.buy_in
        })
        this.link = location.origin + '/ext/cointoss/' + s.id + '/' + game.id
        this.closeFormDialog()
        await request({action: 'navigation.open_new_tab', url: this.link})
      } catch (error) {
        report(error)
      } finally {
        this.busy = false
      }
    },
    async getGame() {
      const ticket = this.qr
      const game = await call(
        '/games/' + this.gameId + '?settings_id=' + this.settingsId
      )
      if (ticket !== this.qr) return
      this.coinflip = game
      this.coinflipHaircut = game.haircut
      this.activeGame = true
      this.gameComplete = game.completed
      this.coinflipWinner = game.winner
    },
    async joinGame() {
      if (this.busy || this.gameComplete) return
      const address = this.lnaddress.trim().toLowerCase()
      if (this.qr.receipt && !this.qr.paid && this.qr.address === address) {
        this.qr.show = true
        return
      }
      this.busy = true
      try {
        const invoice = await call('/games/' + this.gameId + '/join', 'POST', {
          ln_address: address,
          settings_id: this.settingsId
        })
        this.qr = {...invoice, address, show: true}
        this.statusError = false
        await request({
          action: 'payment.subscribe',
          subscriptionId: 'entry',
          paymentHash: invoice.payment_hash
        })
      } catch (error) {
        report(error)
      } finally {
        this.busy = false
      }
    },
    async check() {
      if (this.checking || this.gameComplete) return
      this.checking = true
      const ticket = this.qr
      try {
        if (!ticket.receipt) {
          await this.getGame()
          this.statusError = false
          return
        }
        const res = await call('/games/' + this.gameId + '/status', 'POST', {
          payment_hash: ticket.payment_hash,
          receipt: ticket.receipt,
          settings_id: this.settingsId
        })
        // A new entry may have replaced this invoice while the host was busy.
        if (ticket !== this.qr) return
        this.statusError = false
        if (res.status === 'pending') return
        ticket.show = false
        if (res.status === 'failed') {
          this.qr = {show: false}
          await notify(
            'Invoice failed. Join again for a new invoice.',
            'negative'
          )
          return
        }
        if (res.status === 'paid') {
          if (!ticket.paid) {
            ticket.paid = true
            await notify('Invoice Paid! Waiting for more players...')
          }
          return
        }
        this.coinflipWinner = res.winner
        this.gameComplete = res.status !== 'refund'
        if (res.status === 'refund') await this.getGame()
        clearInterval(this.timer)
        const won = res.status === 'won'
        if (won) celebrate()
        if (won || res.status === 'refund') {
          const title = won
            ? 'You flipping won the coinflip!'
            : 'Game was already full. Refund minus registration fee.'
          await notify(
            title + ' Payment status: ' + res.payment,
            res.payment === 'paid' ? 'positive' : 'warning'
          )
        } else await notify('You lost! Good luck next time!', 'negative')
      } catch (error) {
        if (ticket === this.qr && !this.statusError) {
          this.statusError = true
          report(error)
        }
      } finally {
        this.checking = false
      }
    },
    copyText() {
      return this.copy(this.link)
    },
    copyInvoice() {
      return this.copy(this.qr.payment_request)
    },
    async copy(value) {
      try {
        await Quasar.copyToClipboard(value)
        await notify('Copied to clipboard!')
      } catch {
        Quasar.Dialog.create({
          title: 'Copy',
          prompt: {model: value, type: 'textarea'}
        })
      }
    }
  }
})
app.use(Quasar)
app.component('qrcode-vue', QrcodeVue.default)
app.mount('#app')

function celebrate() {
  const canvas = document.createElement('canvas')
  canvas.className = 'confetti'
  canvas.width = innerWidth
  canvas.height = innerHeight
  document.body.append(canvas)
  const ctx = canvas.getContext('2d')
  const start = performance.now()
  const pieces = Array.from({length: 110}, () => ({
    x: innerWidth * (Math.random() < 0.5 ? 0.15 : 0.85),
    y: Math.random() * innerHeight * 0.6,
    delay: Math.random() * 2,
    dx: Math.random() * 380 - 190,
    dy: -Math.random() * 180,
    color: 'hsl(' + Math.floor(Math.random() * 360) + ' 85% 55%)'
  }))
  function frame(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (const p of pieces) {
      const t = (now - start) / 1000 - p.delay
      if (t < 0) continue
      ctx.fillStyle = p.color
      ctx.fillRect(
        p.x + p.dx * t,
        p.y + p.dy * t + 260 * t * t,
        6,
        9 * Math.cos(t * 10)
      )
    }
    if (now - start < 3000) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}
