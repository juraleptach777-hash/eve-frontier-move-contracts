export function initSpaceStation() {
  const waitCore = setInterval(() => {
    const THREE = window.THREE, core = window._threeCore, scene = core?.scene, camera = core?.camera;
    const shipCtrl = window.shipCtrl || { mesh: scene?.children?.find(o => o.type === "Group" && o.position.length() > 0) };
    if (!THREE || !scene || !camera) return;
    clearInterval(waitCore);

    const stations = [];
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.25 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 2.2 });

    const spawnStation = (x, y, z, title = "СТАНЦІЯ ГРАВЦЯ", sysId = 0) => {
      const g = new THREE.Group(); g.position.set(x, y, z);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(28, 3.4, 16, 48), hullMat); ring.rotation.x = Math.PI / 2;
      const coreCyl = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 30, 24), hullMat);
      const dockRing = new THREE.Mesh(new THREE.TorusGeometry(10, 0.9, 12, 32), glowMat); dockRing.position.z = 16;
      g.add(ring, coreCyl, dockRing);
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 96;
      const cx = cv.getContext("2d"); cx.fillStyle = "rgba(5,15,30,0.9)"; cx.fillRect(10, 10, 492, 76);
      cx.strokeStyle = "#38bdf8"; cx.lineWidth = 4; cx.strokeRect(10, 10, 492, 76);
      cx.fillStyle = "#e0f2fe"; cx.font = "bold 26px sans-serif"; cx.textAlign = "center";
      cx.fillText("🛸 " + title + " [F]", 256, 58);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
      sp.position.set(0, 24, 0); sp.scale.set(36, 6.8, 1); g.add(sp);
      scene.add(g);
      stations.push({ group: g, ring, title, sysId });
    };

    spawnStation(95, 10, -85, "ТОРГОВА СТАНЦІЯ АЛЬФА", 0);
    const savedSt = JSON.parse(localStorage.getItem("deployed_stations") || "[]");
    savedSt.forEach((s, i) => spawnStation(s.x, s.y, s.z, "СТАНЦІЯ ГРАВЦЯ #" + (i + 1), s.sysId ?? 0));

    window.deployPlayerStation = () => {
      if (window.IS_ON_SURFACE) return;
      const sh = JSON.parse(localStorage.getItem("ship_cargo") || "{}");
      const cnt = sh["Космічна станція"] || 0;
      const lg = document.getElementById("log");
      if (cnt < 1) { if (lg) lg.textContent += "\n[СТАНЦІЯ] У трюмі немає скрафченої станції!"; return; }
      sh["Космічна станція"] = cnt - 1; localStorage.setItem("ship_cargo", JSON.stringify(sh));
      const p = shipCtrl?.mesh?.position || { x: 0, y: 10, z: -50 };
      const curS = Number(window.CURRENT_SYSTEM_IDX || 0);
      const pos = { x: Math.round(p.x + 52), y: Math.round(p.y + 4), z: Math.round(p.z - 52), sysId: curS };
      savedSt.push(pos); localStorage.setItem("deployed_stations", JSON.stringify(savedSt));
      spawnStation(pos.x, pos.y, pos.z, "СТАНЦІЯ ГРАВЦЯ #" + savedSt.length, curS);
      if (lg) lg.textContent += `\n[СТАНЦІЯ] Розгорнуто в системі #${curS + 1}! Підлітайте та тисніть [F].`;
    };

    window.flyToMyStation = () => {
      const curS = Number(window.CURRENT_SYSTEM_IDX || 0);
      const target = stations.slice().reverse().find(s => s.sysId === curS) || stations[0];
      if (!target || !shipCtrl?.mesh) return;
      shipCtrl.mesh.position.set(target.group.position.x, target.group.position.y, target.group.position.z + 44);
    };

    const deck = new THREE.Group(); deck.position.set(0, 900, 0); deck.visible = false;
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.35 });
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, roughness: 0.1 });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(84, 1, 84), floorMat);
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(84, 1, 84), wallMat); ceil.position.y = 14;
    const grid = new THREE.GridHelper(84, 21, 0x38bdf8, 0x0f172a); grid.position.y = 0.55;
    deck.add(floor, ceil, grid);

    const addWall = (w, h, d, x, y, z, mat = wallMat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); deck.add(m); };
    addWall(84, 14, 1.5, 0, 7, 42); addWall(1.5, 14, 84, -42, 7, 0); addWall(1.5, 14, 84, 42, 7, 0);
    addWall(84, 3, 1.5, 0, 1.5, -42); addWall(84, 3, 1.5, 0, 12.5, -42); addWall(84, 8, 0.4, 0, 7, -42, glassMat);
    [-28, 0, 28].forEach(px => addWall(2, 14, 2, px, 7, -41.5));
    addWall(26, 14, 1.2, -29, 7, -6); addWall(26, 14, 1.2, 29, 7, -6);
    addWall(1.2, 14, 24, -16, 7, -24); addWall(1.2, 14, 24, 16, 7, -24);

    [[-28, -24], [0, -28], [28, -24], [-22, 18], [22, 18], [0, 0]].forEach(([lx, lz]) => {
      const pl = new THREE.PointLight(0xe0f2fe, 95, 55); pl.position.set(lx, 12.2, lz);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(4, 0.3, 4), glowMat); lamp.position.set(lx, 13.3, lz);
      deck.add(pl, lamp);
    });

    const parkedShip = new THREE.Group();
    const sBody = new THREE.Mesh(new THREE.ConeGeometry(3.2, 11, 8), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 }));
    sBody.rotation.x = -Math.PI / 2;
    const sWing = new THREE.Mesh(new THREE.BoxGeometry(12, 0.5, 4), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.8, roughness: 0.25 }));
    parkedShip.add(sBody, sWing); parkedShip.position.set(0, 3.2, 24); deck.add(parkedShip);

    const terms = [];
    const mkTerm = (x, z, col, title, action) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 2.2), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.8 }));
      m.position.set(x, 2.3, z);
      const c2 = document.createElement("canvas"); c2.width = 256; c2.height = 64;
      const g2 = c2.getContext("2d"); g2.fillStyle = "rgba(0,0,0,0.88)"; g2.fillRect(0, 8, 256, 48);
      g2.fillStyle = "#fff"; g2.font = "bold 20px sans-serif"; g2.textAlign = "center"; g2.fillText(title, 128, 39);
      const lb = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c2), transparent: true }));
      lb.position.set(x, 5.4, z); lb.scale.set(9.5, 2.3, 1); deck.add(m, lb);
      terms.push({ pos: new THREE.Vector3(x, 900.5, z), title, action });
    };
    mkTerm(-29, -28, 0x38bdf8, "[E] БІРЖА / РИНОК", () => window.toggleMarket?.());
    mkTerm(29, -28, 0xffd166, "[E] ВЕРСТАТ КРАФТУ", () => window.toggleCraft?.());
    mkTerm(29, -14, 0x34d399, "[E] СКЛАД СТАНЦІЇ", () => window.toggleCargo?.());
    mkTerm(0, 14, 0xf87171, "[F] СІСТИ В КОРАБЕЛЬ", () => toggleDock());

    const walker = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 1.5, 8, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.4, roughness: 0.3 }));
    body.position.y = 1.6;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.6), glowMat); visor.position.set(0, 2.25, 0.55);
    walker.add(body, visor); walker.position.set(0, 900.5, 8); walker.visible = false;
    scene.add(deck, walker);

    const depBtn = document.createElement("button");
    depBtn.style.cssText = "display:none;position:fixed;bottom:118px;left:50%;transform:translateX(-50%);background:#0284c7;border:2px solid #7dd3fc;color:#fff;padding:7px 15px;border-radius:8px;font-family:sans-serif;font-size:12px;font-weight:bold;z-index:2400;cursor:pointer;";
    depBtn.onclick = window.deployPlayerStation; document.body.appendChild(depBtn);

    const flyBtn = document.createElement("button");
    flyBtn.style.cssText = "display:none;position:fixed;bottom:154px;left:50%;transform:translateX(-50%);background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;padding:5px 12px;border-radius:6px;font-family:sans-serif;font-size:11px;font-weight:bold;z-index:2400;cursor:pointer;";
    flyBtn.textContent = "📡 Маяк: До моєї станції [H]"; flyBtn.onclick = window.flyToMyStation; document.body.appendChild(flyBtn);

    const hud = document.createElement("div");
    hud.style.cssText = "display:none;position:fixed;bottom:78px;left:50%;transform:translateX(-50%);background:rgba(5,15,30,0.95);border:2px solid #38bdf8;color:#e0f2fe;padding:8px 16px;border-radius:8px;font-family:sans-serif;font-size:13px;font-weight:bold;z-index:2400;cursor:pointer;";
    document.body.appendChild(hud);

    const keys = {}; let dockedSt = null, savedShipPos = null, camYaw = 0;
    document.addEventListener("mousemove", e => { if (dockedSt && e.buttons === 2) camYaw -= e.movementX * 0.006; });
    const toggleDock = () => {
      const ship = shipCtrl?.mesh;
      if (!dockedSt) {
        if (!ship) return;
        const near = stations.find(s => s.group.visible && ship.position.distanceTo(s.group.position) < 85);
        if (!near) return;
        dockedSt = near; savedShipPos = ship.position.clone(); window.IS_ON_STATION = true;
        deck.visible = true; walker.visible = true; walker.position.set(0, 900.5, 8); camYaw = 0;
      } else {
        const exitPos = dockedSt.group.position.clone().add(new THREE.Vector3(0, 0, 36));
        dockedSt = null; savedShipPos = null; window.IS_ON_STATION = false; deck.visible = false; walker.visible = false;
        if (ship) ship.position.copy(exitPos);
      }
    };
    document.addEventListener("keydown", e => {
      keys[e.code] = true; if (document.activeElement?.tagName === "INPUT") return;
      if (e.key === "f" || e.key === "F" || e.key === "а" || e.key === "А") toggleDock();
      if (e.key === "p" || e.key === "P" || e.key === "з" || e.key === "З") window.deployPlayerStation();
      if (e.key === "h" || e.key === "H" || e.key === "р" || e.key === "Р") window.flyToMyStation();
      if (dockedSt && (e.key === "e" || e.key === "E" || e.key === "у" || e.key === "У")) {
  const t = terms.find(tm => walker.position.distanceTo(tm.pos) < 7.5); if (t) t.action();
      }
    });
    document.addEventListener("keyup", e => { keys[e.code] = false; }); hud.onclick = toggleDock;

    const tickStation = () => {
      requestAnimationFrame(tickStation);
      const curSys = Number(window.CURRENT_SYSTEM_IDX || 0);
      stations.forEach(s => { s.group.visible = (s.sysId === curSys); s.ring.rotation.z += 0.004; });
      const sh = JSON.parse(localStorage.getItem("ship_cargo") || "{}"), stCnt = sh["Космічна станція"] || 0;
      depBtn.style.display = (!window.IS_ON_SURFACE && !dockedSt && stCnt > 0) ? "block" : "none";
      if (depBtn.style.display === "block") depBtn.textContent = `🛸 Розгорнути станцію [P] (У трюмі: ${stCnt} шт.)`;
      flyBtn.style.display = (!window.IS_ON_SURFACE && !dockedSt && stations.some(s => s.sysId === curSys)) ? "block" : "none";

      if (dockedSt) {
        if (shipCtrl?.mesh && savedShipPos) shipCtrl.mesh.position.copy(savedShipPos);
        const spd = 0.36; let dx = 0, dz = 0;
        if (keys["KeyW"] || keys["ArrowUp"]) dz -= spd; if (keys["KeyS"] || keys["ArrowDown"]) dz += spd;
        if (keys["KeyA"] || keys["ArrowLeft"]) dx -= spd; if (keys["KeyD"] || keys["ArrowRight"]) dx += spd;
        if (dx || dz) {
          const sin = Math.sin(camYaw), cos = Math.cos(camYaw);
          const mx = dx * cos + dz * sin, mz = dz * cos - dx * sin;
          const nx = Math.max(-39, Math.min(39, walker.position.x + mx));
const nz = Math.max(-39, Math.min(39, walker.position.z + mz));
const hitW = (Math.abs(nz + 6) < 1.3 && Math.abs(nx) > 16) || (Math.abs(Math.abs(nx) - 16) < 1.3 && nz < -12);
if (!hitW) { walker.position.x = nx; walker.position.z = nz; }
          walker.rotation.y = Math.atan2(mx, mz);
        }
        camera.position.set(walker.position.x + Math.sin(camYaw) * 11, walker.position.y + 6.2, walker.position.z + Math.cos(camYaw) * 11);
        camera.lookAt(walker.position.x, walker.position.y + 2.2, walker.position.z);
        if (core.renderer) core.renderer.render(scene, camera);
        const nearT = terms.find(tm => walker.position.distanceTo(tm.pos) < 7.5);
        hud.style.display = "block";
        hud.textContent = nearT ? `Термінал: ${nearT.title} (Натисніть [E])` : `🚶 ${dockedSt.title}: [WASD] Кімнатами | [ПКМ] Огляд | [E] Термінал | [F] Виліт`;
        return;
      }
      const ship = shipCtrl?.mesh, nearSt = !window.IS_ON_SURFACE && ship && stations.find(s => s.group.visible && ship.position.distanceTo(s.group.position) < 85);
      hud.style.display = nearSt ? "block" : "none";
      if (nearSt) hud.textContent = `🛸 ${nearSt.title} — Натисніть [F] для входу в док`;
    };
    tickStation();
  }, 350);
}