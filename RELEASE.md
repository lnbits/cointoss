## Coin Toss v0.1.1

The game now reopens an outstanding invoice only for the same Lightning Address. Players can buy another ticket after a confirmed payment. A delayed response from an earlier ticket no longer hides a new QR code, and temporary status errors retry automatically. Failed invoices can be replaced. The storage schema, grants, payout rules and fees are unchanged.

Rust WASM migration of [Coinflip](https://github.com/lnbits/coinflip). Includes owner settings, public games, Lightning entry invoices, winner payments, late refunds and settlement reconciliation. Two percent of fees on the prize pool goes to LNbits.

Requires [LNbits development commit d6c8ec17](https://github.com/lnbits/lnbits/commit/d6c8ec177a5409874459ceaccc9b675a5bf65cfd). Released v1.7.1 lacks required wallet and synchronization APIs. Use the attached runtime ZIP and verify SHA256SUMS. Fresh installations only. Review the background payment cap and read the recovery notes before enabling games.
