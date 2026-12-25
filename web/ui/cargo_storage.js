export function initCargoStorage() {
  const isDev = () => {
    const t = document.body.innerText || "";
    return t.includes("0xfa88") || t.includes("DEV:") || (localStorage.getItem("my_ship_id")?.length || 0) > 5;
  };
  const getData = (k) => JSON.parse(localStorage.getItem(k) || "{}");
  const setData = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  const REV_REC = {
    "Запчастини": "parts", "Енергія для брам": "energy", "Паливо": "fuel",
    "Лазерний бур MK-2": "drill1", "Плазмовий різак MK-3": "drill2", "Кріо-екстрактор MK-4": "drill3",
    "Кріо-скафандр АРКТИК": "suit_cryo", "Термо-скафандр ВУЛКАН": "suit_heat",
    "Біо-скафандр ЕДЕМ": "suit_bio", "Рад-скафандр ПЛАЗМА": "suit_rad",
    "Оборонна турель": "turret", "Космічна станція": "station",
    "Легкий корабель": "light", "Вантажний корабель": "cargo", "Середній крейсер": "med", "Важкий ТИТАН": "titan"
  };

  window.addMinedResource = (name, qty = 10) => {
    const ship = getData("ship_cargo");
    const total = Object.values(ship).reduce((a, b) => a + b, 0);
    if (!isDev() && total + qty > 500) return false;
    ship[name] = (ship[name] || 0) + qty;
    setData("ship_cargo", ship);
    return true;
  };

  window.consumeRecipe = (key, mult = 1) => {
    if (isDev()) {
      if (key === "parts") window.addMinedResource("Запчастини", 10 * mult);
      return true;
    }
    const req = window.RECIPES?.[key];
    if (!req) return true;
    const sh = getData("ship_cargo"), pKey = "planet_store_" + (window._curPlanetName || "default"), st = getData(pKey);
    const miss = [];
    Object.entries(req).forEach(([r, q]) => {
      const need = q * mult, have = (sh[r] || 0) + (st[r] || 0);
      if (have < need) miss.push(`${r} (${have}/${need})`);
    });
    if (miss.length) {
      const lg = document.getElementById("log");
      if (lg) lg.textContent += "\n[КРАФТ] Не вистачає: " + miss.join(", ");
      return false;
    }
    Object.entries(req).forEach(([r, q]) => {
      let left = q * mult;
      const takeSh = Math.min(sh[r] || 0, left); sh[r] = (sh[r] || 0) - takeSh; left -= takeSh;
      if (left > 0) st[r] = (st[r] || 0) - left;
    });
    setData("ship_cargo", sh); setData(pKey, st);
    return true;
  };

  window.moveCargoItem = (fromKey, toKey, itemName, qty) => {
    const src = getData(fromKey), dst = getData(toKey);
    let take = Math.min(src[itemName] || 0, Math.max(1, qty));
    if (take <= 0) return;
    if (toKey === "ship_cargo" && !isDev()) {
      const curTot = Object.values(dst).reduce((a, b) => a + b, 0);
      take = Math.min(take, Math.max(0, 500 - curTot));
    }
    if (take <= 0) return;
    src[itemName] -= take;
    dst[itemName] = (dst[itemName] || 0) + take;
    setData(fromKey, src); setData(toKey, dst);
    render();
  };

  window.recycleFrom = (storeKey, itemName, qty) => {
    const rk = REV_REC[itemName]; if (!rk) return;
    const obj = getData(storeKey), take = Math.min(obj[itemName] || 0, Math.max(1, qty));
    if (take <= 0) return;
    obj[itemName] -= take;
    const mult = (rk === "parts" || rk === "energy" || rk === "fuel") ? Math.ceil(take / 10) : take;
    Object.entries(window.RECIPES?.[rk] || {}).forEach(([r, q]) => {
      if (r === "Запчастини") return;
      obj[r] = (obj[r] || 0) + Math.max(1, Math.ceil(q * 0.7)) * mult;
    });
    setData(storeKey, obj);
    render();
  };

  const box = document.createElement("div");
  box.id = "cargoModal";
  box.style.cssText = "display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(96vw,1080px);max-height:88vh;overflow-y:auto;background:rgba(5,9,18,0.98);border:2px solid #38bdf8;border-radius:12px;padding:14px;z-index:2600;color:#e0f0ff;font-family:sans-serif;font-size:12px;box-shadow:0 0 40px rgba(0,0,0,0.95);";
  document.body.appendChild(box);

  const render = () => {
    const pKey = "planet_store_" + (window._curPlanetName || "default");
    const stKey = "station_store_sys_" + Number(window.CURRENT_SYSTEM_IDX || 0);
    const ship = getData("ship_cargo"), pStore = getData(pKey), sStore = getData(stKey);
    const sTot = Object.values(ship).reduce((a, b) => a + b, 0);
    const capTxt = isDev() ? "∞" : "500";

    const listHtml = (obj, srcKey, targets) => {
      const ents = Object.entries(obj).filter(([, v]) => v > 0);
      return ents.length ? ents.map(([k, v]) => {
        const btns = targets.map(t => `<button onclick="window.moveCargoItem('${srcKey}','${t.k}','${k}',parseInt(this.parentElement.querySelector('input').value||1))" style="background:${t.c};color:#fff;border:none;border-radius:3px;padding:2px 5px;cursor:pointer;font-size:10px;font-weight:bold;">${t.l}</button>`).join("");
        const recB = REV_REC[k] ? `<button onclick="window.recycleFrom('${srcKey}','${k}',parseInt(this.parentElement.querySelector('input').value||1))" title="Переробити в руду" style="background:#b45309;color:#fef3c7;border:none;border-radius:3px;padding:2px 5px;cursor:pointer;font-size:10px;">♻️</button>` : "";
        return `<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;padding:4px 6px;background:#0f172a;border-radius:4px;margin-bottom:3px;"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:135px;" title="${k}">${k}</span><div style="display:flex;align-items:center;gap:3px;"><b style="color:#ffd166;font-size:11px;margin-right:2px;">${v}</b><input type="number" min="1" max="${v}" value="1" style="width:44px;background:#050a14;border:1px solid #38bdf8;color:#ffd166;padding:1px 2px;border-radius:3px;font-size:10px;text-align:center;"/>${btns}${recB}</div></div>`;
      }).join("") : `<div style="color:#64748b;text-align:center;padding:14px;">Порожньо</div>`;
    };

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <b style="color:#38bdf8;font-size:14px;">📦 ЛОГІСТИКА: ТРЮМ КОРАБЛЯ, СКЛАД ПЛАНЕТИ ТА СКЛАД СТАНЦІЇ</b>
        <div style="display:flex;gap:6px;">
          <button id="fullCargoBtn" title="На весь екран" style="background:#0f294a;color:#38bdf8;border:1px solid #38bdf8;border-radius:4px;padding:2px 9px;cursor:pointer;font-weight:bold;">⛶</button>
          <button id="closeCargoBtn" style="background:#1e293b;color:#f87171;border:1px solid #f87171;border-radius:4px;padding:2px 10px;cursor:pointer;font-weight:bold;">✕</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
        <div style="background:#050a14;border:1px solid #1e3a5f;border-radius:8px;padding:8px;">
          <div style="color:#38bdf8;font-weight:bold;margin-bottom:6px;">🚀 Трюм корабля (${sTot} / ${capTxt})</div>
          <div style="max-height:${window._cgFull ? "68vh" : "46vh"};overflow-y:auto;">${listHtml(ship, "ship_cargo", [{ k: pKey, l: "➔Пл", c: "#0284c7" }, { k: stKey, l: "➔Ст", c: "#7c3aed" }])}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:8px;">
            <button id="allToPlBtn" style="background:#0284c7;color:#fff;border:none;border-radius:5px;padding:6px;cursor:pointer;font-weight:bold;font-size:11px;">Все на Планету ➔</button>
            <button id="allToStBtn" style="background:#7c3aed;color:#fff;border:none;border-radius:5px;padding:6px;cursor:pointer;font-weight:bold;font-size:11px;">Все на Станцію ➔</button>
          </div>
        </div>
        <div style="background:#050a14;border:1px solid #1e3a5f;border-radius:8px;padding:8px;">
          <div style="color:#34d399;font-weight:bold;margin-bottom:6px;">🏭 Склад планети (∞)</div>
          <div style="max-height:${window._cgFull ? "68vh" : "46vh"};overflow-y:auto;">${listHtml(pStore, pKey, [{ k: "ship_cargo", l: "⬅Трюм", c: "#059669" }, { k: stKey, l: "➔Ст", c: "#7c3aed" }])}</div>
          <button id="plToShipBtn" style="width:100%;margin-top:8px;background:#059669;color:#fff;border:none;border-radius:5px;padding:6px;cursor:pointer;font-weight:bold;font-size:11px;">⬅ Забрати все в трюм</button>
        </div>
        <div style="background:#050a14;border:1px solid #4c1d95;border-radius:8px;padding:8px;">
          <div style="color:#c084fc;font-weight:bold;margin-bottom:6px;">🛸 Склад станції (∞)</div>
          <div style="max-height:${window._cgFull ? "68vh" : "46vh"};overflow-y:auto;">${listHtml(sStore, stKey, [{ k: "ship_cargo", l: "⬅Трюм", c: "#059669" }, { k: pKey, l: "⬅Пл", c: "#0284c7" }])}</div>
          <button id="stToShipBtn" style="width:100%;margin-top:8px;background:#6d28d9;color:#fff;border:none;border-radius:5px;padding:6px;cursor:pointer;font-weight:bold;font-size:11px;">⬅ Забрати все в трюм</button>
        </div>
      </div>
    `;

    box.querySelector("#closeCargoBtn").onclick = () => { box.style.display = "none"; };
    box.querySelector("#fullCargoBtn").onclick = () => {
      window._cgFull = !window._cgFull;
      box.style.width = window._cgFull ? "97vw" : "min(96vw,1080px)";
      box.style.height = window._cgFull ? "92vh" : "auto";
      render();
    };
    const moveAll = (srcK, dstK) => {
      const s = getData(srcK), d = getData(dstK);
      Object.entries(s).forEach(([k, v]) => { d[k] = (d[k] || 0) + v; });
      setData(srcK, {}); setData(dstK, d); render();
    };
    box.querySelector("#allToPlBtn").onclick = () => moveAll("ship_cargo", pKey);
    box.querySelector("#allToStBtn").onclick = () => moveAll("ship_cargo", stKey);
    box.querySelector("#plToShipBtn").onclick = () => moveAll(pKey, "ship_cargo");
    box.querySelector("#stToShipBtn").onclick = () => moveAll(stKey, "ship_cargo");
  };

  setInterval(() => {
    if (isDev() && !window._devFilled) {
      window._devFilled = true;
      const cur = getData("ship_cargo");
const inf = { "Залізна руда": 999999, "Титанова руда": 999999, "Кріо-лід": 999999, "Біомаса": 999999, "Гелій-3": 999999, "Плазма-ізотоп": 999999, "Запчастини": 999999 };
      setData("ship_cargo", { ...cur, ...inf });
    }
    const mapBtn = document.getElementById("tabMapBtn");
    if (mapBtn && !document.getElementById("tabCargoBtn")) {
      const cb = mapBtn.cloneNode(true); cb.id = "tabCargoBtn"; cb.textContent = "Трюм";
      mapBtn.after(cb); cb.onclick = window.toggleCargo;
    }
  }, 400);

  window.toggleCargo = () => { box.style.display = box.style.display === "none" ? "block" : "none"; if (box.style.display === "block") render(); };
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && box.style.display === "block") box.style.display = "none";
    if ((e.key === "i" || e.key === "I" || e.key === "ш" || e.key === "Ш") && document.activeElement?.tagName !== "INPUT") window.toggleCargo();
  });
}