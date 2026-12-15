## Coin Toss v0.1.2

Approve the new ext.storage.transaction permission. A draw now commits with its winner obligation. Late entries reserve one refund per invoice. The outgoing hash and submission marker commit together before each wallet call. Interrupted submissions remain available for reconciliation.

Rust WASM migration of [Coinflip](https://github.com/lnbits/coinflip). Includes owner settings, public games, Lightning entry invoices, winner payments, late refunds and settlement reconciliation. Two percent of fees on the prize pool goes to LNbits.

Requires [LNbits development commit 2b9cbbbd](https://github.com/lnbits/lnbits/commit/2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d). Released v1.7.1 lacks required wallet and synchronization APIs. Use the attached runtime ZIP and verify SHA256SUMS. Fresh installations only. Review the background payment cap and read the recovery notes before enabling games.
