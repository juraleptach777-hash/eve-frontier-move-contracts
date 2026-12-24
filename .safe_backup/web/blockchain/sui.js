import { Transaction } from "https://esm.sh/@mysten/sui/transactions";
import { bindEconomyActions } from "./economy_sui.js";

export function initSui(shipCtrl, suits) {
  const P = "0x86c772ab44cf4ef2bc821816e4e869e37098699023ad9aa8a5fe818b05ed6fb2";
  let w, a;

  const lg = m => {
    const el = document.getElementById("log");
    if (el) { el.textContent += "\n" + m; el.scrollTop = el.scrollHeight; }
  };

  const syncMyShipFromChain = async (ownerAddr) => {
    try {
      const resp = await fetch("https://sui.io", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "suix_getOwnedObjects",
          params: [ownerAddr, { filter: { StructType: P + "::ship::Ship" } }]
        })
      });
      const json = await resp.json();
      const list = json?.result?.data || [];
      if (list.length > 0) {
        const shipObjId = list[list.length - 1].data.objectId;
        localStorage.setItem("my_ship_id", shipObjId);
        const inp = document.querySelector('input[placeholder*="ID корабля"]');
        if (inp) inp.value = shipObjId;
        lg("Знайдено NFT Корабель: " + shipObjId.slice(0, 14) + "...");
      }
    } catch (e) {}
  };
  window.conn = async (silent = false) => {
    try {
      const ws = new Array();
      window.dispatchEvent(new CustomEvent("wallet-standard:app-ready", { detail: { register: x => ws.push(x) } }));
      w = ws.find(x => x.features["sui:signAndExecuteTransaction"]);
      if (!w) { if (!silent) lg("Slush гаманець не знайдено!"); return; }
      const cr = await w.features["standard:connect"].connect({ silent });
      a = cr.accounts.find(x => x.address.startsWith("0xfa88")) || cr.accounts[0];
      if (!a) return;

      localStorage.setItem("slush_auto", "1");
      const wEl = document.getElementById("w");
      if (wEl) wEl.textContent = a.address.slice(0, 6) + "..." + a.address.slice(-4);
      lg("Підключено Slush гаманець: " + a.address.slice(0, 10) + "...");
      await syncMyShipFromChain(a.address);
    } catch (e) {
      if (!silent) lg("Помилка підключення: " + (e.message || e));
    }
  };

  const exec = async (lbl, fn) => {
    if (!w || !a) {
      await window.conn(false);
      if (!w || !a) return alert("Спочатку підключіть Slush Wallet!");
    }
    try {
      const tx = new Transaction();
      fn(tx);
      lg("Відправка транзакції: " + lbl + "...");
      const r = await w.features["sui:signAndExecuteTransaction"].signAndExecuteTransaction({
        transaction: tx,
        account: a,
        chain: "sui:testnet"
      });
      lg("Успішно [" + lbl + "] -> " + r.digest.slice(0, 14) + "...");
      if (lbl.includes("mint_ship")) {
        setTimeout(() => syncMyShipFromChain(a.address), 1500);
      }
    } catch (e) {
      lg("Помилка: " + (e.message || e));
    }
  };

  bindEconomyActions(exec, P);

  const getShipId = () => {
    const id = localStorage.getItem("my_ship_id");
    if (!id || id.startsWith("0x0000")) {
      alert("Спочатку натисніть '1. Створити Легкий корабль' справа!");
      return null;
    }
    return id;
  };

  window.callExp = (fn, ex) => {
    const sId = getShipId();
    if (!sId) return;
    if (fn === "mine_crystals" && shipCtrl?.fireLaser) shipCtrl.fireLaser();
    if (fn === "repair_landed_ship" && suits?.activateShield) suits.activateShield();
    exec(fn, tx => {
      const args = typeof ex === "function" ? ex(tx) : ex;
      tx.moveCall({ target: P + "::planetary_expedition::" + fn, arguments: [tx.object(sId), ...args] });
    });
  };

  window.suit = () => {
    if (suits?.equipSuit) suits.equipSuit("SolarRangerSuit");
    window.callExp("craft_and_equip_suit", t => [t.pure.u64(1), t.pure.string("SolarRangerSuit")]);
  };
  window.dev = () => window.callExp("fabricate_tech_device", t => [t.pure.u64(2)]);
  window.repair = () => window.callExp("repair_landed_ship", t => [t.pure.u64(5)]);

  window.buildFortress = () => exec("build_race_station", tx => {
    const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(100000000)]);
    tx.moveCall({ target: P + "::race_station::build_race_station", arguments: [tx.pure.u8(1), coin] });
  });

  window.createCorp = () => exec("create_corporation", tx => {
    tx.moveCall({ target: P + "::corp_shares::create_corporation", arguments: [tx.pure.u64(1000), tx.pure.u64(100000000)] });
  });

  window.createAllowlist = () => {
    if (a) window.open("https://suiscan.xyz" + a.address, "_blank");
  };

  if (localStorage.getItem("slush_auto") === "1") {
    setTimeout(() => window.conn(true), 600);
  }
}