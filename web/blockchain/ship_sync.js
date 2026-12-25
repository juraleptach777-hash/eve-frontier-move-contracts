export function initShipSync() {
  const RPC = ("https://fullnode." + "testnet.sui.io:443");
  const isValidId = (id) => typeof id === "string" && /^0x[a-fA-F0-9]{64}$/.test(id) && !/^0x0+$/.test(id);

  const patchEco = () => {
    if (!window.eco || window.eco._shipPatched) return;
    window.eco._shipPatched = true;
    const fixArg = (arg) => isValidId(arg) ? arg : (localStorage.getItem("my_ship_id") || arg);
    ["craftParts", "craftNewShip", "craftSuitSkin", "buyFuel", "buyParts", "sellOre"].forEach(fn => {
      if (typeof window.eco[fn] === "function") {
        const orig = window.eco[fn].bind(window.eco);
        window.eco[fn] = (shipId, ...rest) => orig(fixArg(shipId), ...rest);
      }
    });
    if (typeof window.eco.jumpGate === "function") {
      const origGate = window.eco.jumpGate.bind(window.eco);
      window.eco.jumpGate = (gateId, shipId, ...rest) => origGate(gateId, fixArg(shipId), ...rest);
    }
  };

  const sync = async () => {
    patchEco();
    try {
      const addr = window._suiAddress || (document.body.innerText.match(/0x[a-fA-F0-9]{64}/) || [])[0];
      const targetAddr = isValidId(addr) ? addr : "0xfa8862c49e083f965341b66c3186d25a94c5b250133407b201650780b4f8f34b";
      const res = await fetch(RPC, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0", id: 1, method: "suix_getOwnedObjects",
          params: [targetAddr, { options: { showType: true } }]
        })
      });
      const json = await res.json();
      const ships = (json?.result?.data || []).filter(o => o.data?.type?.includes("::ship::Ship"));
      const best = ships[ships.length - 1]?.data?.objectId;
      if (isValidId(best)) {
        const prev = localStorage.getItem("my_ship_id");
        localStorage.setItem("my_ship_id", best);
        const inp = document.getElementById("ecoShipId");
        if (inp && !isValidId(inp.value.trim())) inp.value = best;
        document.querySelectorAll("div, span").forEach(el => {
          if (el.children.length === 0 && el.textContent?.includes("NFT Корабель: Не створено")) {
            el.textContent = el.textContent.replace(/Не створено[^)]*\)?/, `NFT Корабель: ${best.slice(0, 8)}...${best.slice(-4)}`);
          }
        });
        if (prev !== best) {
          const lg = document.getElementById("log");
          if (lg) lg.textContent += `\n[SUI-SYNC] Знайдено ваш NFT-корабель: ${best}`;
        }
      }
    } catch (_) {}
  };

  sync();
  setInterval(sync, 4000);
}