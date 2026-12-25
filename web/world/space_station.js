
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

    const hud = document.createElement("div");
    hud.style.cssText = "display:none;position:fixed;bottom:78px;left:50%;transform:translateX(-50%);background:rgba(5,15,30,0.95);border:2px solid #38bdf8;color:#e0f2fe;padding:8px 16px;border-radius:8px;font-family:sans-serif;font-size:13px;font-weight:bold;z-index:2400;cursor:pointer;";
    document.body.appendChild(hud);

    const keys = {}; let dockedSt = null, savedShipPos = null, camYaw = 0;
    document.addEventListener("mousemove", e => { if (dockedSt && e.buttons === 2) camYaw -= e.movementX * 0.006; });
    const toggleDock = () => {
      const ship = shipCtrl?.mesh, lg = document.getElementById("log");
      if (!dockedSt) {
        if (!ship) return;
        const near = stations.find(s => s.group.visible && ship.position.distanceTo(s.group.position) < 80);
        if (!near) return;
        dockedSt = near; savedShipPos = ship.position.clone(); window.IS_ON_STATION = true;
        deck.visible = true; walker.visible = true; walker.position.set(0, 900.5, 8); camYaw = 0;
        if (lg) lg.textContent += `\n[СТАНЦІЯ] Ви в доку "${near.title}"! Кімнатами [WASD], огляд [ПКМ], термінали [E], виліт [F].`;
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
      if (dockedSt && (e.key === "e" || e.key === "E" || e.key === "у" || e.key === "У")) {
        const t = terms.find(tm => walker.position.distanceTo(tm.pos) < 7.5); if (t) t.action();
      }
    });
    document.addEventListener("keyup", e => { keys[e.code] = false; }); hud.onclick = toggleDock;

    const tickStation = () => {
      requestAnimationFrame(tickStation);
      const curSys = Number(window.CURRENT_SYSTEM_IDX || 0); stations.forEach(s => { s.group.visible = (s.sysId === curSys); s.ring.rotation.z += 0.004; });
      const sh = JSON.parse(localStorage.getItem("ship_cargo") || "{}"), stCnt = sh["Космічна станція"] || 0;
      if (!window.IS_ON_SURFACE && !dockedSt && stCnt > 0) { depBtn.style.display = "block"; depBtn.textContent = `🛸 Розгорнути станцію [P] (У трюмі: ${stCnt} шт.)`; }
      else { depBtn.style.display = "none"; }
      if (dockedSt) {
        if (shipCtrl?.mesh && savedShipPos) shipCtrl.mesh.position.copy(savedShipPos);
        const spd = 0.36; let dx = 0, dz = 0;
        if (keys["KeyW"] || keys["ArrowUp"]) dz -= spd; if (keys["KeyS"] || keys["ArrowDown"]) dz += spd;
        if (keys["KeyA"] || keys["ArrowLeft"]) dx -= spd; if (keys["KeyD"] || keys["ArrowRight"]) dx += spd;
        if (dx || dz) {
          const sin = Math.sin(camYaw), cos = Math.cos(camYaw);
          const mx = dx * cos + dz * sin, mz = dz * cos - dx * sin;
          walker.position.x = Math.max(-39, Math.min(39, walker.position.x + mx));
          walker.position.z = Math.max(-39, Math.min(39, walker.position.z + mz));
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
      const ship = shipCtrl?.mesh, nearSt = !window.IS_ON_SURFACE && ship && stations.find(s => s.group.visible && ship.position.distanceTo(s.group.position) < 80);
      if (nearSt) { hud.style.display = "block"; hud.textContent = `🛸 ${nearSt.title} — Натисніть [F] для входу в док`; }
      else { hud.style.display = "none"; }
    };
    tickStation();
  }, 350);
}