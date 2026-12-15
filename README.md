# Coin Toss

> A Rust WASM migration of [Coinflip](https://github.com/lnbits/coinflip/tree/e9b2ddf20fdc843d9fe7f90b8e4e94e269b9033d) by arcbtc and LNbits.

Create a paid game, share a link and accept Lightning invoices for a fixed number of entries. One paid entry wins the pot less the registration fee. Each paid entry beyond capacity gets a refund less that fee. This is gambling and involves financial risk. [GambleAware](https://www.gambleaware.org/)

![Game settings](docs/admin.png)
![Public game](docs/game.png)
<img src="docs/mobile.png" width="300" alt="Mobile game">

## Compatibility and installation

Use [LNbits dev 2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d](https://github.com/lnbits/lnbits/commit/2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d). The project version on that commit is 1.7.1. **The released v1.7.1 tag is incompatible.** The server must support synchronized exports, immutable invoice bindings and source-bound invoice status. No compatible stable minimum has been verified.

For a fresh installation on the specified build, use a WASM source referencing the verified cointoss-0.1.2.zip, its SHA-256 and the tagged config. Review the permissions in Extensions, install, activate and enable for your account. Existing Coinflip data is untouched. Development registry listing awaits a compatible core release.

## Configuration and payouts

Enable Coinflip Games, select an owned Lightning wallet, choose a registration fee, player limit and maximum buy-in, then update settings. Review the wallet-specific payment prompt. External winners need external payments allowed. Set the per-payment grant to cover the maximum prize you intend to pay. This limit applies to each payment, with no total budget. A separate wallet funded for routing fees is recommended. Changing wallets disables new joins on games bound to the old wallet. Fees are fixed at creation.

Create a game, enter its title, player count and buy-in, and open the public link. Each participant supplies a Lightning Address that can accept the prize and refund amounts. Reopening the current unpaid entry for the same address shows the same invoice. Changing the address or joining again after payment creates a separate entry. Earlier invoices remain payable for their original addresses until expiry. The QR dialog updates via the parent payment channel and a server status check. Temporary status errors retry automatically. Addresses stay private except for the winning address, which is announced on the game page.

The fee is entered in percent, with up to two decimal places. The prize and refunds round down to whole sats. The extension sends **2% of the collected registration fee** on the winning pot to lnbits@nostr.com after successful payout, rounded down to whole sats. For two tickets of 1,000 sats at 5%, the winner gets 1,900 sats and the contribution is 2 sats. The host chooses the random entropy for the draw. Player count is limited to 2–1,000 to bound the stored game. The fee must leave a positive refund.

| Permission | Purpose |
| --- | --- |
| ext.storage.read, ext.storage.write | Owner-scoped settings, games, tickets and payout records |
| `ext.storage.transaction` | Record admissions with winner or refund obligations and claim each outgoing invoice once. |
| wallet.list | Select the receiving wallet |
| wallet.create_invoice_public | Issue the game’s fixed invoice using its stored wallet |
| wallet.invoice_status | Verify the ticket’s settlement, source and exact millisatoshi amount |
| utils.basic | Secure draw and BOLT11 invoice validation |
| wallet.pay_invoice | LNbits requires this permission to resolve a Lightning Address. There is no interactive pay route |
| wallet.pay_invoice_background | Pay the winner, late refunds and contribution under the wallet grant |
| wallet.payments.refresh | Allow the owner to refresh payment status in Payouts |

### Recovery

Run one server process per database. Synchronized exports serialize owner operations in this deployment. The game records entries and the winning index together. The server persists each outgoing hash before requesting payment. Payouts in the sending, pending or review states never automatically resubmit. Refresh the payment in the authenticated Payouts section and check wallet history before taking any manual action. A crash before payment submission can leave a record without a corresponding wallet payment. Ambiguous submissions require operator review. Keep the public page open through settlement so the receipt can trigger reconciliation if the invoice event is missed. A missing grant or unavailable Lightning Address can delay payout. After correcting that issue, choose Resume for an awaiting invoice. This repeats the receipt check through the public route and still requires the wallet grant.

## Development

Use Rust 1.96.1, Python 3.12 with uv, and Node 24. Check out the pinned core above and the [registry validator](https://github.com/lnbits/lnbits-extensions-wasm/tree/f8fc89e69dd1ee6c6a90f42f33405ddf7cf25687). Core’s npm lockfile supplies Playwright and the build-time Vue compiler.

```sh
export LNBITS_CORE_PATH=/absolute/path/to/lnbits
export LNBITS_REGISTRY_PATH=/absolute/path/to/lnbits-extensions-wasm
export PYTHON="$LNBITS_CORE_PATH/.venv/bin/python"
(cd "$LNBITS_CORE_PATH" && uv sync --locked && npm ci && npx playwright install chromium)
rustup target add wasm32-wasip2
rustup component add clippy rustfmt
make check
make build
make package
make test-integration
```

The check target runs rustfmt, Clippy on both targets and Rust unit tests. Integration installs the generated ZIP with the real manager on a temporary SQLite FakeWallet instance. External LNURL replies come from fixtures and an isolated beneficiary wallet. Set COINFLIP_SOURCE to an absolute path to the Python repository to compare original and migrated layouts in Chromium. Capture files are under dist. The bridge adapts the MIT-licensed LNbits Nostr Tipbot implementation.

## Release

Check the versions, review screenshots, run the full checks and wait for main CI to pass. Push a fresh matching tag. The release job publishes the verified ZIP and SHA256SUMS from the tag workflow. Compare the public download with the workflow artifact, run shasum -a 256 -c SHA256SUMS and check the registry validator. Register only against a compatible core release.
