## Coin Toss v0.1.3

Approve the ext.storage.transaction permission. A draw commits with its winner obligation. Late entries reserve one refund per invoice. The outgoing hash and submission marker commit together before each wallet call. Interrupted submissions remain available for reconciliation.

Rust WASM migration of [Coinflip](https://github.com/lnbits/coinflip). Includes owner settings, public games, Lightning entry invoices, winner payments, late refunds and settlement reconciliation. Two percent of fees on the prize pool goes to LNbits.

This patch raises the minimum LNbits version to **1.8.0-rc1** for transactional game records and payment status checks. Tested against core [b8e160f74](https://github.com/lnbits/lnbits/commit/b8e160f74de0118bc2e0e25f7b905000c059d0a8). Use the attached runtime ZIP and verify SHA256SUMS. Fresh installations only. Review the background payment cap and read the recovery notes before enabling games.
