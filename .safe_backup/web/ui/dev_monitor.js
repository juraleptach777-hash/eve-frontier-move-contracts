const initDevMonitor = () => {
  const logs = [];
  let mode = "normal"; // normal | full | min

  const pushLog = (type, msg) => {
    const time = new Date().toLocaleTimeString("uk-UA", { hour12: false });
    logs.unshift({ time, type, msg });
    if (logs.length > 120) logs.pop();
  };

  window.addEventListener("error", (e) => {
    pushLog("ERR", e.message + " (" + (e.filename || "").split("/").pop() + ":" + e.lineno + ")");
  });
  window.addEventListener("unhandledrejection", (e) => {
    pushLog("ERR", "" + (e.reason && e.reason.message ? e.reason.message : e.reason));
  });

  let lastLogLen = 0;
  setInterval(() => {
    const logEl = document.getElementById("log");
    if (logEl && logEl.textContent.length !== lastLogLen) {
      const lines = logEl.textContent.trim().split("\n");
      const last = lines[lines.length - 1] || "";
      lastLogLen = logEl.textContent.length;
      if (last) {
        const isErr = last.includes("Помилка") || last.includes("Error");
        pushLog(isErr ? "FAIL" : "OK", last);
      }
    }
  }, 250);

  const box = document.createElement("div");
  box.id = "devMonitorScreen";

  const styles = {
    normal: "position:fixed;top:128px;left:12px;width:340px;height:250px;resize:both;overflow:hidden;background:rgba(6,10,18,0.96);border:1px solid #10b981;border-radius:8px;padding:10px;color:#d1fae5;font-family:monospace;font-size:12px;z-index:2000;display:flex;flex-direction:column;gap:8px;box-shadow:0 4px 24px rgba(0,0,0,0.85);",
    full: "position:fixed;top:0;left:0;width:100vw;height:100vh;resize:none;overflow:hidden;background:#030712;border:2px solid #10b981;border-radius:0;padding:18px;color:#d1fae5;font-family:monospace;font-size:15px;z-index:99999;display:flex;flex-direction:column;gap:12px;box-sizing:border-box;",
    min: "position:fixed;top:128px;left:12px;width:auto;height:auto;resize:none;background:rgba(6,10,18,0.95);border:1px solid #10b981;border-radius:8px;padding:6px 10px;color:#d1fae5;font-family:monospace;font-size:12px;z-index:2000;display:flex;flex-direction:column;"
  };

  box.style.cssText = styles.normal;
  box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #065f46;padding-bottom:6px;gap:8px;"><b style="color:#34d399;">[DEV ТЕСТ-МОНІТОР]</b><div style="display:flex;gap:6px;"><button id="btnCopyDev" style="background:#059669;color:#fff;border:0;padding:4px 8px;border-radius:4px;cursor:pointer;font-weight:bold;">Копіювати</button><button id="btnFullDev" style="background:#0284c7;color:#fff;border:0;padding:4px 10px;border-radius:4px;cursor:pointer;font-weight:bold;">⛶ На весь екран [F9]</button><button id="btnMinDev" style="background:#1e293b;color:#cbd5e1;border:0;padding:4px 8px;border-radius:4px;cursor:pointer;">[~]</button></div></div><div id="devMonStatus" style="background:#020617;padding:8px;border-radius:6px;border:1px solid #1e293b;line-height:1.5;"></div><div id="devMonHistory" style="flex:1;overflow-y:auto;background:#020617;padding:8px;border-radius:6px;border:1px solid #1e293b;line-height:1.45;"></div>';
  document.body.appendChild(box);
  const setMode = (newMode) => {
    mode = newMode;
    box.style.cssText = styles[mode];
    const st = document.getElementById("devMonStatus");
    const hi = document.getElementById("devMonHistory");
    const btnF = document.getElementById("btnFullDev");
    if (mode === "min") {
      st.style.display = "none";
      hi.style.display = "none";
      btnF.textContent = "⛶ На весь екран [F9]";
    } else {
      st.style.display = "block";
      hi.style.display = "block";
      btnF.textContent = mode === "full" ? "🗗 Вийти з повного екрана [F9]" : "⛶ На весь екран [F9]";
    }
  };

  document.getElementById("btnFullDev").onclick = () => setMode(mode === "full" ? "normal" : "full");
  document.getElementById("btnMinDev").onclick = () => setMode(mode === "min" ? "normal" : "min");
  document.getElementById("btnCopyDev").onclick = () => {
    const txt = logs.map(l => "[" + l.time + "] [" + l.type + "] " + l.msg).join("\n");
    navigator.clipboard?.writeText(txt);
    pushLog("OK", "Весь звіт тестування скопійовано в буфер!");
  };

  window.addEventListener("keydown", (e) => {
    if (e.key === "F9" && (document.getElementById("w")?.textContent || "").toLowerCase().startsWith("0xfa88")) { e.preventDefault(); setMode(mode === "full" ? "normal" : "full"); }
    if (e.key === "`" || e.key === "~" || e.key === "ё") { setMode(mode === "min" ? "normal" : "min"); }
  });

  setInterval(() => {
    const wAddr = (document.getElementById('w')?.textContent || '').toLowerCase(); if (!wAddr.startsWith('0xfa88')) {
      box.style.display = "none";
      return;
    }
    box.style.display = "flex";

    const ok = (c) => c ? '<span style="color:#4ade80;">OK</span>' : '<span style="color:#f87171;">FAIL</span>';
    const hasGalaxy = !!(window.GALAXY_DATA && window.GALAXY_DATA.totalSystems === 100);
    const hasEco = !!window.eco;
    const hasPilot = !!(window.autopilotLand || window.enterSurface);
    const wallet = document.getElementById("w")?.textContent || "Не підключено";
    const shipId = localStorage.getItem("my_ship_id") || "Не створено (Натисни '1. Створити Легкий корабль')";
    const loc = window.IS_ON_SURFACE ? "НА ПЛАНЕТІ (Surface)" : "У КОСМОСІ (Orbit/Space)";
    const target = window.TARGET_PLANET ? window.TARGET_PLANET.name : "Не вибрано";

    document.getElementById("devMonStatus").innerHTML =
      '<div><b>Модулі:</b> Галактика(100): ' + ok(hasGalaxy) + ' | Sui-Eco: ' + ok(hasEco) + ' | Автопілот: ' + ok(hasPilot) + '</div>' +
      '<div><b>Гаманець:</b> <span style="color:#fbbf24;">' + wallet + '</span> | <b>Локація:</b> <span style="color:#38bdf8;">' + loc + '</span></div>' +
      '<div><b>Ціль:</b> ' + target + ' | <b>NFT Корабель:</b> <span style="color:#a7f3d0;">' + shipId + '</span></div>';

    document.getElementById("devMonHistory").innerHTML = logs.length === 0
      ? '<span style="color:#64748b;">Очікування дій... Натисніть будь-яку кнопку в грі або розтягніть це вікно за кут.</span>'
      : logs.map(l => {
          const col = l.type === "FAIL" || l.type === "ERR" ? "#f87171" : "#4ade80";
          return '<div style="margin-bottom:5px;border-bottom:1px solid #0f172a;padding-bottom:3px;"><span style="color:#64748b;">[' + l.time + ']</span> <b style="color:' + col + ';">[' + l.type + ']</b> ' + l.msg + '</div>';
        }).join("");
  }, 300);
};

initDevMonitor();