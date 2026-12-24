const initGalaxyNav = () => {
  const galaxy = window.GALAXY_DATA;
  if (!galaxy) { setTimeout(initGalaxyNav, 200); return; }

  window.PLAYER_RESOURCES = {
    fuel: 100,
    maxFuel: 100,
    credits: 1000,
    ore: 0,
    crystals: 0,
    devInfinite: false
  };

  let currentSysId = 1;
  let currentPlanetIdx = 1;

  const devBar = document.createElement("div");
  devBar.style.cssText = "position:fixed;top:88px;left:12px;background:rgba(10,16,28,0.92);border:1px solid #f59e0b;border-radius:8px;padding:6px 10px;color:#e0f0ff;font-family:sans-serif;font-size:11px;z-index:999;display:flex;align-items:center;gap:8px;";
  devBar.innerHTML = '<span id="fuelStatus">Паливо: <b style="color:#4ade80;">∞ (DEV)</b></span><button id="btnToggleDev" style="background:#059669;color:#fff;border:0;padding:3px 8px;border-radius:4px;cursor:pointer;font-weight:bold;">DEV: ∞ ВКЛ</button>';
  document.body.appendChild(devBar);

  const isDevOwner = () => (document.getElementById('w')?.textContent || '').toLowerCase().startsWith('0xfa88');
  const updateFuelUI = () => { const b = document.getElementById('btnToggleDev'); if (b) b.style.display = isDevOwner() ? 'inline-block' : 'none';
    const r = window.PLAYER_RESOURCES;
    const btn = document.getElementById("btnToggleDev");
    const st = document.getElementById("fuelStatus");
    if (r.devInfinite) {
      r.fuel = 999999; r.credits = 999999; r.ore = 999999; r.crystals = 999999;
      st.innerHTML = 'Паливо: <b style="color:#4ade80;">∞</b> | Кредити: <b style="color:#fbbf24;">∞</b>';
      btn.textContent = "DEV: ∞ ВКЛ";
      btn.style.background = "#059669";
    } else {
      st.innerHTML = 'Паливо: <b style="color:#38bdf8;">' + r.fuel + '/' + r.maxFuel + '</b> | Кредити: <b style="color:#fbbf24;">' + r.credits + '</b>';
      btn.textContent = "DEV: ВИМК";
      btn.style.background = "#475569";
    }
  };
  updateFuelUI();

  document.getElementById("btnToggleDev").onclick = () => {
    window.PLAYER_RESOURCES.devInfinite = !window.PLAYER_RESOURCES.devInfinite;
    if (!window.PLAYER_RESOURCES.devInfinite) {
      window.PLAYER_RESOURCES.fuel = 100;
      window.PLAYER_RESOURCES.credits = 1000;
    }
    updateFuelUI();
  };

  const spendFuel = (amount, actionLabel) => {
    const r = window.PLAYER_RESOURCES;
    if (r.devInfinite) { updateFuelUI(); return true; }
    if (r.fuel < amount) {
      alert('Недостатньо палива для "' + actionLabel + '"! Потрібно: ' + amount + ' од., є: ' + r.fuel + ' од.');
      return false;
    }
    r.fuel -= amount;
    updateFuelUI();
    return true;
  };

  const navDiv = document.createElement("div");
  navDiv.style.cssText = "position:fixed;left:12px;bottom:12px;width:305px;background:rgba(10,16,28,0.94);border:1px solid #38bdf8;border-radius:8px;padding:10px;color:#e0f0ff;font-family:sans-serif;font-size:12px;z-index:999;display:flex;flex-direction:column;gap:6px;";
  navDiv.innerHTML = '<div id="navModeBadge" style="text-align:center;font-weight:bold;padding:4px;border-radius:4px;background:#0f172a;color:#38bdf8;">РЕЖИМ: ОРБІТАЛЬНІ БРАМИ</div><select id="navGateSelect" style="background:#070d17;border:1px solid #36598a;color:#fff;padding:6px;border-radius:4px;font-size:11px;"></select><div id="navDetails" style="background:#070d17;padding:6px;border-radius:4px;font-size:11px;line-height:1.4;"></div><button id="btnNavAction" style="background:#0284c7;color:#fff;border:0;padding:7px;border-radius:4px;cursor:pointer;font-weight:bold;"></button><button id="btnShipAutoPilot" style="background:#10b981;color:#052e16;border:0;padding:7px;border-radius:4px;cursor:pointer;font-weight:bold;"></button><button id="btnNavSecondary" style="background:#334155;color:#e2e8f0;border:0;padding:5px;border-radius:4px;cursor:pointer;font-size:11px;"></button>';
  document.body.appendChild(navDiv);

  const badge = document.getElementById("navModeBadge");
  const selectEl = document.getElementById("navGateSelect");
  const detailsEl = document.getElementById("navDetails");
  const btnMain = document.getElementById("btnNavAction");
  const btnPilot = document.getElementById("btnShipAutoPilot");
  const btnSec = document.getElementById("btnNavSecondary");
  let lastMode = "";

  const detectMode = () => {
    if (window.IS_ON_SURFACE) return "SURFACE";
    if (window.getTargetTelemetry) {
      const t = window.getTargetTelemetry();
      if (t && t.dist > 1500) return "SYSTEM";
    }
    return "ORBIT";
  };
  const renderContextUI = (force = false) => {
    const mode = detectMode();
    if (mode === lastMode && !force) return;
    lastMode = mode;

    const sys = galaxy.getSystem(currentSysId);
    const curPl = sys.planets[currentPlanetIdx - 1] || sys.planets[0];

    if (mode === "SURFACE") {
      badge.textContent = "ПЛАНЕТА: " + curPl.name + " (ТІЛЬКИ МАЛІ БРАМИ)";
      badge.style.color = "#4ade80";
      navDiv.style.borderColor = "#10b981";
      selectEl.innerHTML = '<option value="mine_1">Мала брама #1: Північна рудна жила (' + curPl.name + ')</option><option value="mine_2">Мала брама #2: Кристалічний розлом (' + curPl.name + ')</option><option value="base_main">Мала брама #3: Космодром (до корабля)</option>';
      detailsEl.innerHTML = '<div><b>Локація:</b> Поверхня ' + curPl.name + '</div><div><b>Скафандр:</b> ' + curPl.suitReq + '</div><div><b>Зліт у космос:</b> Автопілотом корабля (30 палива)</div>';
      btnMain.textContent = "Пройти Малою наземною брамою (15 кр)";
      btnMain.style.background = "#059669";
      btnPilot.style.display = "block";
      btnPilot.textContent = "АВТОПІЛОТ: Зліт корабля на орбіту (30 палива)";
      btnPilot.style.background = "#38bdf8";
      btnSec.style.display = "none";
    } else if (mode === "SYSTEM") {
      badge.textContent = "СИСТЕМА #" + sys.id + " " + sys.name + " (ВЕЛИКІ БРАМИ)";
      badge.style.color = "#c084fc";
      navDiv.style.borderColor = "#a855f7";
      selectEl.innerHTML = galaxy.systems.map(s => '<option value="' + s.id + '"' + (s.id === currentSysId ? ' selected' : '') + '>Велика брама -> #' + s.id + ' ' + s.name + ' [' + s.planetCount + ' пл. | Мито: ' + s.gateFee + ' кр]</option>').join("");
      detailsEl.innerHTML = '<div><b>Вузол:</b> Велика зоряна брама (' + sys.name + ')</div><div><b>Монополія:</b> Корп. ' + sys.raceName + ' | <b>Мито:</b> ' + sys.gateFee + ' кр</div>';
      btnMain.textContent = "Пройти Великою зоряною брамою";
      btnMain.style.background = "#7e22ce";
      btnPilot.style.display = "none";
      btnSec.style.display = "block";
      btnSec.textContent = "Летіти до першої планети (" + sys.planets[0].name + ")";
    } else {
      badge.textContent = "ОРБІТА: " + curPl.name + " (СЕРЕДНІ БРАМИ)";
      badge.style.color = "#38bdf8";
      navDiv.style.borderColor = "#38bdf8";
      selectEl.innerHTML = sys.planets.map(p => '<option value="' + p.index + '"' + (p.index === currentPlanetIdx ? ' selected' : '') + '>Середня брама -> ' + p.name + ' [' + p.resourceName.split(',')[0] + ']</option>').join("");
      detailsEl.innerHTML = '<div><b>Орбіта:</b> ' + curPl.name + ' | <b>Ресурси:</b> ' + curPl.resourceName + '</div><div><b>Посадка:</b> Автопілот корабля в атмосферу (20 палива)</div>';
      btnMain.textContent = "Переліт Середньою орбітальною брамою (50 кр)";
      btnMain.style.background = "#0284c7";
      btnPilot.style.display = "block";
      btnPilot.textContent = "АВТОПІЛОТ: Посадка корабля на " + curPl.name + " (20 палива)";
      btnPilot.style.background = "#10b981";
      btnSec.style.display = "block";
      btnSec.textContent = "Вийти до Великої зоряної брами системи";
    }
  };

  btnPilot.onclick = () => {
    const mode = detectMode();
    const sys = galaxy.getSystem(currentSysId);
    const curPl = sys.planets[currentPlanetIdx - 1] || sys.planets[0];
    const logEl = document.getElementById("log");

    if (mode === "ORBIT") {
      if (!spendFuel(20, "Посадка на планету")) return;
      window.IS_ON_SURFACE = true;
      if (window.enterSurface) window.enterSurface(curPl.name, curPl.rCol || 0x10b981);
      if (logEl) { logEl.textContent += '\n[АВТОПІЛОТ ПОСАДКИ] Витрачено 20 палива. Посадка на "' + curPl.name + '".'; logEl.scrollTop = logEl.scrollHeight; }
      renderContextUI(true);
    } else if (mode === "SURFACE") {
      if (!spendFuel(30, "Зліт на орбіту")) return;
      window.IS_ON_SURFACE = false;
      if (window.exitSurface) window.exitSurface();
      if (logEl) { logEl.textContent += '\n[АВТОПІЛОТ ЗЛЬОТУ] Витрачено 30 палива. Вихід на орбіту "' + curPl.name + '".'; logEl.scrollTop = logEl.scrollHeight; }
      renderContextUI(true);
    }
  };

  btnMain.onclick = () => {
    const mode = detectMode();
    const sys = galaxy.getSystem(currentSysId);
    const logEl = document.getElementById("log");

    if (mode === "SURFACE") {
      if (logEl) { logEl.textContent += '\n[МАЛА БРАМА] Наземний перехід (' + selectEl.options[selectEl.selectedIndex].text + '). Мито: 15 кр.'; logEl.scrollTop = logEl.scrollHeight; }
    } else if (mode === "SYSTEM") {
      currentSysId = Number(selectEl.value);
      currentPlanetIdx = 1;
      const targetSys = galaxy.getSystem(currentSysId);
      if (window.setSystemNebula) window.setSystemNebula(currentSysId);
      if (window.onSystemJump) window.onSystemJump(targetSys, null);
      if (logEl) { logEl.textContent += '\n[ВЕЛИКА БРАМА] Перехід у систему #' + targetSys.id + ' "' + targetSys.name + '". Мито: ' + targetSys.gateFee + ' кр.'; logEl.scrollTop = logEl.scrollHeight; }
      renderContextUI(true);
    } else {
      currentPlanetIdx = Number(selectEl.value);
      const targetPl = sys.planets[currentPlanetIdx - 1] || sys.planets[0];
      window.TARGET_PLANET = targetPl;
      if (window.onSystemJump) window.onSystemJump(sys, targetPl);
      if (logEl) { logEl.textContent += '\n[СЕРЕДНЯ БРАМА] Переліт на орбіту "' + targetPl.name + '". Мито: 50 кр.'; logEl.scrollTop = logEl.scrollHeight; }
      renderContextUI(true);
    }
  };

  btnSec.onclick = () => {
    const mode = detectMode();
    const sys = galaxy.getSystem(currentSysId);
    if (mode === "ORBIT") {
      window.TARGET_PLANET = null;
      if (window.onSystemJump) window.onSystemJump(sys, null);
      renderContextUI(true);
    } else if (mode === "SYSTEM") {
      currentPlanetIdx = 1;
      const pl = sys.planets[0];
      window.TARGET_PLANET = pl;
      if (window.onSystemJump) window.onSystemJump(sys, pl);
      renderContextUI(true);
    }
  };

  renderContextUI(true);
  let devAutoActivated = false; setInterval(() => { if (!devAutoActivated && isDevOwner()) { devAutoActivated = true; window.PLAYER_RESOURCES.devInfinite = true; updateFuelUI(); } renderContextUI(false); }, 400);
};

initGalaxyNav();