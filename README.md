# VELKORYN: Star Worlds & Sui Move Smart Contracts

A collection of production-ready smart contracts written in **Move** for **VELKORYN: Star Worlds** and the **Sui** ecosystem, focused on autonomous space infrastructure, player-driven economies, corporate governance, and on-chain planetary survival NFTs.

## Live Deployment (Sui Testnet)
* **Planetary Expedition NFT Contract (`planetary_expedition`):**
  * **Package ID:** `0x9e9e74178c3ad3fb74e6c0a2acce48ad3d42929f669dd4bacce7a00ee8590314`
  * **Live Explorer NFT Character (`Explorer`, Version 5):** `0xe380447bde924af1db9f3b21c23ba3d053aab87a07a831fcaab4d4227f7317ff`

## Projects

### 1. Planetary Expedition & Sci-Fi Survival NFT RPG (`planetary_expedition.move`) — *Live on Testnet*
An on-chain planetary landing, crafting, and interplanetary resource economy system where each colonist is minted as a mutable Sui NFT (`Explorer` with `key, store`):
* **Specialized Spacesuits & Climate Protection:** Players fabricate and equip hermetic suits (`Vacuum`, `Cryo-Thermal`, `Solar-Cooling`, `Acid-Hazmat`) at stations or bases to survive harsh planetary environments.
* **Sci-Fi Resource Extraction & Crafting:** Supports `Plasma Cutters`, `Seismic Laser Drills`, `Aero-Bioreactors` (oxygen & food synthesis), `Hydro-Drones`, and `Solar Collectors`.
* **Interplanetary Supply & Ship Maintenance:** Balances life-rich biosphere worlds against resource-rich dead worlds, enabling players to recharge ship capacitors (`Energy`) and repair hull integrity (`HP`) directly via on-chain transactions.

### 2. Autonomous Space Fortress & Trade Hub (`frontier_fortress.move`)
A complete economic and defense protocol for a player-owned starbase:
* **Ore Exchange & Space Gas Station (+50% Margin):** Automatically buys raw ore from miners, refines it into fuel, and sells ore/fuel to travelers at a +50% convenience markup.
* **Bank-Grade Treasury Protection:** Enforces an untouchable defense reserve (`MIN_DEFENSE_BUDGET`) to prevent bankruptcy during high-volume buybacks.
* **Alert Mode (`is_under_attack`):** Automatically pauses civilian gate transit during pirate raids so peaceful traders never lose funds or warp into crossfire.
* **Three-Tier Defense & Mercenaries:** Separate HP pools for outer turrets, gate hull, and high-armor vault with automatic coin burn on breach, mercenary call-ins, and ore-based repairs.
* **One-Way Dead-End Prison:** Isolates verified pirates in a dead-end system and pays single-claim bounties to external bounty hunters upon coordinate verification.

### 3. Space Corporation Shares & Anti-Corruption DAO (`corp_shares.move`)
An on-chain equity, governance, and dividend distribution system for space alliances:
* **Share Issuance & Secondary Market:** Investors purchase corporation shares using `Table<address, u64>` ledgers and can freely transfer shares between verified members.
* **Multi-Round Dividend Payouts:** Fair proportional profit distribution across unlimited payout rounds (`dividend_round`) with double-claim protection.
* **Shareholder Voting:** Weighted on-chain governance where `1 share = 1 vote`.
* **Anti-Corruption Slashing:** Permanently blacklists traitors, freezes their payouts, and confiscates their shares back into the corporation's public pool.

### 4. VELKORYN: Star Worlds Trading Post Security Extension (`allowlist.move`)
A custom extension built on top of CCP Games' official `builder-scaffold` (`trade` package):
* **Pirate Blacklist:** Inverts standard allowlists to permit all peaceful pilots while blocking flagged pirates (`EPlayerIsBlacklisted`).
* **Station Alert Quarantine (`is_under_attack`):** Allows station owners to lock down civilian trade during active pirate raids (`EStationUnderAttack`).

## Tech Stack
* **Language:** Move (Sui Framework)
* **Tools:** Sui CLI, VS Code (`move-analyzer`), Git

