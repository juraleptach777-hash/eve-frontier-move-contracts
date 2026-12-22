export async function initSui(shipCtrl, suits) {
  const sdkUrl = "https://" + "esm.sh/@mysten/sui@1.21.0/transactions";
  const { Transaction } = await import(sdkUrl);

  const P = "0x64c7d072a770a64655b36878c8fb30ab628c5ca44a01890abc9066d2001ba62c";
  const D = "0x8b308f3509d391ccd2507f45f5b9423d4b1d886e82bb7e67cb49245062f8071a";
  let w, a;

  const lg = m => {
    const el = document.getElementById("log");
    el.textContent += "\n" + m;
    el.scrollTop = el.scrollHeight;
  };

  window.conn = async () => {
    const ws = new Array();
    window.dispatchEvent(new CustomEvent("wallet-standard:app-ready", { detail: { register: x => ws.push(x) } }));
    w = ws.find(x => x.features["sui:signAndExecuteTransaction"]);
    if (!w) return lg("Slush не знайдено");
    a = (await w.features["standard:connect"].connect()).accounts.find(x => x.address.startsWith("0xfa88")) || a;
    document.getElementById("w").textContent = a.address.slice(0, 6) + "..." + a.address.slice(-4);
    lg("Підключено гаманець: " + a.address.slice(0, 10) + "...");
    suits.activateShield();
  };

  const exec = async (lbl, fn) => {
    if (!w) return alert("Спочатку підключіть Slush Wallet!");
    const tx = new Transaction();
    fn(tx);
    lg("Підпишіть: " + lbl + "...");
    const r = await w.features["sui:signAndExecuteTransaction"].signAndExecuteTransaction({ transaction: tx, account: a, chain: "sui:devnet" });
    lg("Успіх [" + lbl + "] -> " + r.digest.slice(0, 14) + "...");
  };

  window.callExp = (fn, ex) => {
    if (fn === "mine_crystals") shipCtrl.fireLaser();
    if (fn === "repair_landed_ship") suits.activateShield();
    exec(fn, tx => {
      const args = typeof ex === 'function' ? ex(tx) : ex;
      tx.moveCall({ target: P + "::planetary_expedition::" + fn, arguments: new Array(tx.object(D), ...args) });
    });
  };

  window.suit = () => {
    suits.equipSuit("SolarRangerSuit");
    callExp("craft_and_equip_suit", t => new Array(t.pure.u64(1), t.pure.string("SolarRangerSuit")));
  };
  window.dev = () => callExp("fabricate_tech_device", t => new Array(t.pure.u64(2)));
  window.repair = () => callExp("repair_landed_ship", t => new Array(t.pure.u64(5)));

  window.buildFortress = () => exec("build_fortress", tx => {
    const f = tx.moveCall({ target: P + "::frontier_fortress::build_fortress", arguments: new Array(tx.pure.address(a.address)) });
    tx.transferObjects(new Array(f), a.address);
  });

  window.createCorp = () => exec("create_corporation", tx => {
    const c = tx.moveCall({ target: P + "::corp_shares::create_corporation", arguments: new Array(tx.pure.address(a.address), tx.pure.u64(1000), tx.pure.u64(10)) });
    tx.transferObjects(new Array(c), a.address);
  });

  window.createAllowlist = () => exec("allowlist::create", tx => {
    const c = tx.moveCall({ target: P + "::allowlist::create", arguments: new Array() });
    tx.transferObjects(new Array(c), a.address);
  });
}
