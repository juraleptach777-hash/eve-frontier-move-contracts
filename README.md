# EVE Frontier & Sui Move Smart Contracts

A collection of production-ready smart contracts written in **Move** for **EVE Frontier** and the **Sui** ecosystem, focused on autonomous space infrastructure, player-driven economies, corporate governance, and planetary survival mechanics.

## Live Deployment (Sui Testnet)
* **Planetary Expedition Contract (`planetary_expedition`):**
  * **Package ID:** `0xb566bf13411044cede7e28c49378d3a1efa135571a3bd81f3e0c92b95314dd2a`
  * **Explorer Link:** [View Live on SuiScan Testnet](https://suiscan.xyz)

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

### 3. Planetary Expedition & Sci-Fi Survival RPG (`planetary_expedition.move`)
An on-chain planetary landing, crafting, and interplanetary resource economy system:
* **Specialized Spacesuits & Climate Protection:** Players fabricate and equip hermetic suits (`Vacuum`, `Cryo-Thermal`, `Solar-Cooling`, `Acid-Hazmat`) at stations or bases to survive harsh planetary environments.
* **Sci-Fi Resource Extraction & Crafting:** Supports `Plasma Cutters`, `Seismic Laser Drills`, `Aero-Bioreactors` (oxygen & food synthesis), `Hydro-Drones`, and `Solar Collectors`.
* **Interplanetary Supply & Ship Maintenance:** Balances life-rich biosphere worlds against resource-rich dead worlds, enabling players to trade life supplies for energy crystals, repair hull integrity (`HP`), and recharge ship capacitors (`Energy`) on the surface.

### 4. EVE Frontier Trading Post Security Extension (`allowlist.move`)
A custom extension built on top of CCP Games' official `builder-scaffold` (`trade` package):
* **Pirate Blacklist:** Inverts standard allowlists to permit all peaceful pilots while blocking flagged pirates (`EPlayerIsBlacklisted`).
* **Station Alert Quarantine (`is_under_attack`):** Allows station owners to lock down civilian trade during active pirate raids (`EStationUnderAttack`).

## Tech Stack
* **Language:** Move (Sui Framework)
* **Tools:** Sui CLI, VS Code (`move-analyzer`), Git
