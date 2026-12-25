export function initSuitCraftExt() {
  const SUITS = [
    { k: "suit_cryo", n: "Кріо-скафандр АРКТИК", desc: "❄️ Крига/Вода (-175°C) | Кріо-лід: 35, Титан: 20, Запч: 8", rec: { "Кріо-лід": 35, "Титанова руда": 20, "Запчастини": 8 } },
    { k: "suit_heat", n: "Термо-скафандр ВУЛКАН", desc: "🔥 Рудна/Спека (+440°C) | Залізо: 40, Титан: 30, Гелій-3: 10", rec: { "Залізна руда": 40, "Титанова руда": 30, "Гелій-3": 10 } },
    { k: "suit_bio", n: "Біо-скафандр ЕДЕМ", desc: "☣️ Біосфера/Спори | Біомаса: 40, Кріо-лід: 20, Титан: 15", rec: { "Біомаса": 40, "Кріо-лід": 20, "Титанова руда": 15 } },
    { k: "suit_rad", n: "Рад-скафандр ПЛАЗМА", desc: "⚡ Газ/Радіація | Гелій-3: 25, Плазма: 20, Титан: 35", rec: { "Гелій-3": 25, "Плазма-ізотоп": 20, "Титанова руда": 35 } }
  ];
  window.RECIPES = { ...(window.RECIPES || {}), ...Object.fromEntries(SUITS.map(s => [s.k, s.rec])) };

  window.craftWeatherSuit = (k) => {
    const s = SUITS.find(x => x.k === k); if (!s) return;
    if (window.consumeRecipe && !window.consumeRecipe(k, 1)) return;
    const targetKey = window.IS_ON_SURFACE ? ("planet_store_" + (window._curPlanetName || "default")) : "ship_cargo";
    const obj = JSON.parse(localStorage.getItem(targetKey) || "{}");
    obj[s.n] = (obj[s.n] || 0) + 1;
    localStorage.setItem(targetKey, JSON.stringify(obj));
    localStorage.setItem("active_suit", s.n);
    const lg = document.getElementById("log");
    if (lg) lg.textContent += `\n[КРАФТ] Створено та одягнено: "${s.n}"!`;
  };

  setInterval(() => {
    const cm = document.getElementById("craftModal");
    if (cm && cm.style.display === "block" && !cm.querySelector("#weatherSuitsBlock")) {
      const wrap = document.createElement("div");
      wrap.id = "weatherSuitsBlock";
      wrap.style.cssText = "margin-top:8px;border-top:1px solid #38bdf8;padding-top:8px;";
      wrap.innerHTML = `<div style="color:#38bdf8;font-weight:bold;margin-bottom:5px;">🧑‍🚀 ПОГОДНІ СКАФАНДРИ ДЛЯ ПЛАНЕТ (Активний: ${localStorage.getItem("active_suit") || "Стандартний"})</div>` +
        SUITS.map(s => `<div style="display:flex;justify-content:space-between;align-items:center;background:#0a1628;padding:6px 8px;border-radius:6px;margin-bottom:4px;border:1px solid #1e3a5f;"><div><b style="color:#f8fafc;">${s.n}</b><div style="color:#94a3b8;font-size:11px;">${s.desc}</div></div><button data-ws="${s.k}" style="background:#059669;color:#fff;border:none;border-radius:5px;padding:5px 12px;cursor:pointer;font-size:11px;font-weight:bold;">Крафт</button></div>`).join("");
      cm.appendChild(wrap);
      wrap.querySelectorAll("button[data-ws]").forEach(b => { b.onclick = () => { window.craftWeatherSuit(b.dataset.ws); wrap.remove(); }; });
    }

    const cg = document.getElementById("cargoModal");
    if (cg && cg.style.display === "block") {
      cg.querySelectorAll("span").forEach(sp => {
        const txt = (sp.textContent || "").trim();
        if ((txt.includes("скафандр") || txt.includes("Exo-Suit")) && !sp.parentElement.querySelector(".eq-btn")) {
          const btn = document.createElement("button");
          btn.className = "eq-btn";
          btn.textContent = "🧑‍🚀 Одягнути";
          btn.style.cssText = "background:#059669;color:#fff;border:none;border-radius:3px;padding:2px 6px;cursor:pointer;font-size:10px;font-weight:bold;margin-right:3px;";
          btn.onclick = () => {
            localStorage.setItem("active_suit", txt);
            const lg = document.getElementById("log");
            if (lg) lg.textContent += `\n[СКАФАНДР] Одягнуто: "${txt}"!`;
          };
          sp.parentElement.querySelector("div")?.prepend(btn);
        }
      });
    }
  }, 300);
}