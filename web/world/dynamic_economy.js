export function initDynamicEconomy() {
  window.ONLINE_PLAYERS = Number(localStorage.getItem("sim_online_players") || 1);

  const now = Date.now();
  const last = Number(localStorage.getItem("eco_last_seen") || now);
  const minsAway = Math.min(240, Math.floor((now - last) / 60000));
  localStorage.setItem("eco_last_seen", String(now));
  setInterval(() => localStorage.setItem("eco_last_seen", String(Date.now())), 15000);

  if (minsAway >= 1) {
    const depSt = JSON.parse(localStorage.getItem("deployed_stations") || "[]");
    const factor = Math.max(1, 7 - window.ONLINE_PLAYERS);
    const oreGain = minsAway * factor * 2;
    const crGain = minsAway * factor * 5;
    if (depSt.length > 0) {
      const stKey = "station_store_sys_" + (depSt[0].sysId ?? 0);
      const stObj = JSON.parse(localStorage.getItem(stKey) || "{}");
      stObj["Залізна руда"] = (stObj["Залізна руда"] || 0) + oreGain;
      stObj["Титанова руда"] = (stObj["Титанова руда"] || 0) + Math.floor(oreGain * 0.5);
      localStorage.setItem(stKey, JSON.stringify(stObj));
    }
    localStorage.setItem("player_credits", String(Number(localStorage.getItem("player_credits") || 1000) + crGain));
    setTimeout(() => {
      const lg = document.getElementById("log");
      if (lg) lg.textContent += `\n[АВТО-ЕКОНОМІКА] Поки вас не було (${minsAway} хв), NPC-флот (активно ${factor}/6) наторгував +${crGain} кр та +${oreGain} руди!`;
    }, 1200);
  }

  setInterval(() => {
    const scene = window._threeCore?.scene;
    if (!scene || window.IS_ON_SURFACE || window.IS_ON_STATION) return;
    const online = Math.max(1, Number(window.ONLINE_PLAYERS || 1));
    const maxNpcs = Math.max(1, 7 - online);
    let seen = 0;
    scene.children.forEach(o => {
      if (o.type === "Group" && o.scale.x === 2 && o.children.some(c => c.isSprite)) {
        seen++;
        if (seen > maxNpcs) o.visible = false;
      }
    });

    const mkt = document.getElementById("marketModal");
    if (mkt && mkt.style.display !== "none" && !mkt.querySelector("#popBalanceBox")) {
      const bar = document.createElement("div");
      bar.id = "popBalanceBox";
      bar.style.cssText = "background:#071021;border:1px solid #38bdf8;border-radius:8px;padding:6px 10px;display:flex;justify-content:space-between;align-items:center;font-size:11px;";
      const renderBar = () => {
        const p = Number(window.ONLINE_PLAYERS || 1);
        const activeNpc = Math.max(1, 7 - p);
        bar.innerHTML = `<span>👥 Гравців у секторі: <b style="color:#4ade80;">${p}</b> &nbsp;|&nbsp; 🤖 Активних NPC-економістів: <b style="color:#fbbf24;">${activeNpc} / 6</b></span><div style="display:flex;gap:4px;"><button id="plMinus" style="background:#1e293b;color:#fff;border:1px solid #475569;border-radius:4px;padding:2px 8px;cursor:pointer;">- Гравець</button><button id="plPlus" style="background:#0284c7;color:#fff;border:none;border-radius:4px;padding:2px 8px;cursor:pointer;">+ Гравець</button></div>`;
        bar.querySelector("#plMinus").onclick = () => { window.ONLINE_PLAYERS = Math.max(1, p - 1); localStorage.setItem("sim_online_players", String(window.ONLINE_PLAYERS)); renderBar(); };
        bar.querySelector("#plPlus").onclick = () => { window.ONLINE_PLAYERS = Math.min(6, p + 1); localStorage.setItem("sim_online_players", String(window.ONLINE_PLAYERS)); renderBar(); };
      };
      renderBar();
      mkt.appendChild(bar);
    }
  }, 500);
}