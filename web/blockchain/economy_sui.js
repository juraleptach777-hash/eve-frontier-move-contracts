export function bindEconomyActions(exec, P) {
  window.eco = {
    packageId: P,
    // Базові дії корабля, ринку, крафту та P2P-біржі
    mintShip: (race, shipClass) => exec("ship::mint_ship", tx => {
      tx.moveCall({ target: `${P}::ship::mint_ship`, arguments: [tx.pure.u8(race), tx.pure.u8(shipClass)] });
    }),
    buyFuel: (shipId, amount) => exec("ship::buy_monopoly_fuel", tx => {
      tx.moveCall({ target: `${P}::ship::buy_monopoly_fuel`, arguments: [tx.object(((shipId) && !String(shipId).startsWith("0x000") && String(shipId) !== "0x0") ? (shipId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.pure.u64(amount)] });
    }),
    jumpGate: (gateId, shipId) => exec("gate::jump", tx => {
      tx.moveCall({ target: `${P}::gate::jump`, arguments: [tx.object(((gateId) && !String(gateId).startsWith("0x000") && String(gateId) !== "0x0") ? (gateId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.object(((shipId) && !String(shipId).startsWith("0x000") && String(shipId) !== "0x0") ? (shipId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001"))] });
    }),
    sellOre: (marketId, shipId, amount) => exec("trade::sell_ore", tx => {
      tx.moveCall({ target: `${P}::trade::sell_ore_to_planet`, arguments: [tx.object(((marketId) && !String(marketId).startsWith("0x000") && String(marketId) !== "0x0") ? (marketId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.object(((shipId) && !String(shipId).startsWith("0x000") && String(shipId) !== "0x0") ? (shipId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.pure.u64(amount)] });
    }),
    buyParts: (marketId, shipId, amount) => exec("trade::buy_parts", tx => {
      tx.moveCall({ target: `${P}::trade::buy_parts_from_planet`, arguments: [tx.object(((marketId) && !String(marketId).startsWith("0x000") && String(marketId) !== "0x0") ? (marketId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.object(((shipId) && !String(shipId).startsWith("0x000") && String(shipId) !== "0x0") ? (shipId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.pure.u64(amount)] });
    }),
    barter: (minerId, crafterId, oreAmt, partsAmt) => exec("trade::barter", tx => {
      tx.moveCall({ target: `${P}::trade::barter_ore_for_parts`, arguments: [tx.object(((minerId) && !String(minerId).startsWith("0x000") && String(minerId) !== "0x0") ? (minerId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.object(((crafterId) && !String(crafterId).startsWith("0x000") && String(crafterId) !== "0x0") ? (crafterId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.pure.u64(oreAmt), tx.pure.u64(partsAmt)] });
    }),
    craftNewShip: (shipId, targetClass) => exec("craft::ship", tx => { tx.moveCall({ target: `${P}::craft::craft_ship`, arguments: [tx.object(((shipId) && !String(shipId).startsWith("0x000") && String(shipId) !== "0x0") ? (shipId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.pure.u8(targetClass)] }); }), craftParts: (shipId, count) => exec("craft::parts", tx => {
      tx.moveCall({ target: `${P}::craft::craft_parts`, arguments: [tx.object(((shipId) && !String(shipId).startsWith("0x000") && String(shipId) !== "0x0") ? (shipId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.pure.u64(count)] });
    }),
    craftSuitSkin: (shipId, name, tier) => exec("craft::suit_skin", tx => {
      tx.moveCall({ target: `${P}::craft::craft_suit_skin`, arguments: [tx.object(((shipId) && !String(shipId).startsWith("0x000") && String(shipId) !== "0x0") ? (shipId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.pure.string(name), tx.pure.u8(tier)] });
    }),
    listShare: (shareId, priceMist, devWallet) => exec("share::list", tx => {
      tx.moveCall({ target: `${P}::share_exchange::list_share_for_sui`, arguments: [tx.object(((shareId) && !String(shareId).startsWith("0x000") && String(shareId) !== "0x0") ? (shareId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.pure.u64(priceMist), tx.pure.address(devWallet)] });
    }),
    buyShare: (listingId, priceMist) => exec("share::buy", tx => {
      const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(priceMist)]);
      tx.moveCall({ target: `${P}::share_exchange::buy_share_with_sui`, arguments: [tx.object(((listingId) && !String(listingId).startsWith("0x000") && String(listingId) !== "0x0") ? (listingId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), coin] });
    }),

    // Нові модулі: Расові станції (1..8), Фортеця та Корпорація
    buildRaceStation: (raceId, depositMist) => exec("race_station::build", tx => {
      const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(depositMist)]);
      tx.moveCall({ target: `${P}::race_station::build_race_station`, arguments: [tx.pure.u8(raceId), coin] });
    }),
    buyStationFuel: (stationId, pilotRaceId, amount, payMist) => exec("race_station::buy_fuel", tx => {
      const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(payMist)]);
      tx.moveCall({ target: `${P}::race_station::buy_fuel`, arguments: [tx.object(((stationId) && !String(stationId).startsWith("0x000") && String(stationId) !== "0x0") ? (stationId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001")), tx.pure.u8(pilotRaceId), tx.pure.u64(amount), coin] });
    }),
    buildFortress: (depositMist) => exec("fortress::build", tx => {
      const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(depositMist)]);
      tx.moveCall({ target: `${P}::frontier_fortress::build_fortress`, arguments: [coin] });
    }),
    createCorp: (totalShares, sharePriceMist) => exec("corp::create", tx => {
      tx.moveCall({ target: `${P}::corp_shares::create_corporation`, arguments: [tx.pure.u64(totalShares), tx.pure.u64(sharePriceMist)] });
    }),
    claimDividends: (corpId) => exec("corp::claim_dividends", tx => {
      tx.moveCall({ target: `${P}::corp_shares::claim_dividends`, arguments: [tx.object(((corpId) && !String(corpId).startsWith("0x000") && String(corpId) !== "0x0") ? (corpId) : (localStorage.getItem("my_ship_id") || "0x0000000000000000000000000000000000000000000000000000000000000001"))] });
    })
  };
}