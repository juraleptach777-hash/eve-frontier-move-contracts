# EVE Frontier & Sui Move Smart Contracts

A collection of production-ready smart contracts written in **Move** for **EVE Frontier** and the **Sui** ecosystem, focused on autonomous space infrastructure, player-driven economies, and anti-fraud security.

## Projects

### 1. Autonomous Space Fortress & Trade Hub (`frontier_fortress.move`)
A complete economic and defense protocol for a player-owned starbase:
* **Ore Exchange & Space Gas Station (+50% Margin):** Automatically buys raw ore from miners, refines it into fuel, and sells ore/fuel to travelers at a +50% convenience markup.
* **Bank-Grade Treasury Protection:** Enforces an untouchable defense reserve (`MIN_DEFENSE_BUDGET`) to prevent bankruptcy during high-volume buybacks.
* **Alert Mode (`is_under_attack`):** Automatically pauses civilian gate transit during pirate raids so peaceful traders never lose funds or warp into crossfire.
* **Three-Tier Defense & Mercenaries:** Separate HP pools for outer turrets, gate hull, and high-armor vault with automatic coin burn on breach, mercenary call-ins, and ore-based repairs.
* **One-Way Dead-End Prison:** Isolates verified pirates in a dead-end system and pays single-claim bounties to external bounty hunters upon coordinate verification.

### 2. Space Corporation Shares & Anti-Corruption DAO (`corp_shares.move`)
An on-chain equity, governance, and dividend distribution system for space alliances:
* **Share Issuance & Secondary Market:** Investors purchase corporation shares using `Table<address, u64>` ledgers and can freely transfer shares between verified members.
* **Multi-Round Dividend Payouts:** Fair proportional profit distribution across unlimited payout rounds (`dividend_round`) with double-claim protection.
* **Shareholder Voting:** Weighted on-chain governance where `1 share = 1 vote`.
* **Anti-Corruption Slashing:** Permanently blacklists traitors, freezes their payouts, and confiscates their shares back into the corporation's public pool.

## Tech Stack
* **Language:** Move (Sui Framework)
* **Tools:** Sui CLI, VS Code (`move-analyzer`), Git
