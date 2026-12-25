export function initSuitWeather() {
  const ZONES = [
    { match: /криг|вод|лід|ice|water/i, env: "❄️ КРІО-ШТОРМ (-175°C)", suit: "Кріо-скафандр АРКТИК", col: 0x38bdf8, vis: 0xe0f2fe },
    { match: /руд|лав|вулк|кам|ore|lava/i, env: "🔥 ТЕРМО-АД (+440°C)", suit: "Термо-скафандр ВУЛКАН", col: 0xf97316, vis: 0xfef08a },
    { match: /біо|ліс|едем|bio|forest/i, env: "☣️ ТОКСИЧНІ СПОРИ (98%)", suit: "Біо-скафандр ЕДЕМ", col: 0x10b981, vis: 0xa7f3d0 },
    { match: /газ|плазм|аном|gas|plasma/i, env: "⚡ РАДІАЦІЯ (920 мЗв/г)", suit: "Рад-скафандр ПЛАЗМА", col: 0xa855f7, vis: 0xf5d0fe }
  ];

  const hud = document.createElement("div");
  hud.id = "weatherSuitHud";
  hud.style.cssText = "display:none;position:fixed;top:48px;left:50%;transform:translateX(-50%);background:rgba(5,12,24,0.92);border:1px solid #38bdf8;border-radius:8px;padding:6px 14px;color:#e0f0ff;font-family:sans-serif;font-size:12px;z-index:1200;box-shadow:0 0 20px rgba(0,0,0,0.8);text-align:center;";
  document.body.appendChild(hud);

  const recolorPlayer = (suitCol, visorCol) => {
    const scene = window._threeCore?.scene;
    if (!scene) return;
    scene.traverse(o => {
      if (o.isMesh && o.geometry?.type === "CapsuleGeometry" && o.parent?.position?.y > 0) {
        if (o.material) { o.material.color.setHex(suitCol); o.material.needsUpdate = true; }
      }
      if (o.isMesh && o.geometry?.type === "BoxGeometry" && o.parent?.children?.some(c => c.geometry?.type === "SphereGeometry")) {
        if (o.material && o.geometry.parameters?.width > 0.8) {
          o.material.color.setHex(suitCol); o.material.needsUpdate = true;
        }
      }
    });
  };

  setInterval(() => {
    if (!window.IS_ON_SURFACE) {
      hud.style.display = "none";
      window.SUIT_PROTECTED = true;
      return;
    }
    const pName = String(window._curPlanetName || "Планета");
    const zone = ZONES.find(z => z.match.test(pName)) || ZONES[1];
    const sh = JSON.parse(localStorage.getItem("ship_cargo") || "{}");
    const hasReq = (sh[zone.suit] || 0) > 0;

    if (hasReq && localStorage.getItem("active_suit") !== zone.suit) {
      localStorage.setItem("active_suit", zone.suit);
      const lg = document.getElementById("log");
      if (lg) lg.textContent += `\n[СКАФАНДР] Авто-екіпіровано "${zone.suit}" для умов "${zone.env}"!`;
    }

    const active = localStorage.getItem("active_suit") || "Стандартний";
    const ok = hasReq || active === zone.suit;
    window.SUIT_PROTECTED = ok;
    recolorPlayer(ok ? zone.col : 0x94a3b8, zone.vis);

    hud.style.display = "block";
    hud.style.borderColor = ok ? "#22c55e" : "#ef4444";
    hud.innerHTML = ok
      ? `<b>${zone.env}</b> &nbsp;|&nbsp; <span style="color:#4ade80;">🛡️ ЗАХИСТ 100%: ${zone.suit}</span>`
      : `<b>${zone.env}</b> &nbsp;|&nbsp; <span style="color:#f87171;">⚠️ БЕЗ ЗАХИСТУ! Потрібен: <b>${zone.suit}</b> (Крафт [C])</span>`;
  }, 600);
}