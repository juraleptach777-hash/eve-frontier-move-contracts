export function initNpcConvoys() {
  const wait = setInterval(() => {
    const THREE = window.THREE, core = window._threeCore, scene = core?.scene;
    if (!THREE || !scene) return;
    clearInterval(wait);

    const buildNpcShip = (type) => {
      const g = new THREE.Group();
      const metal = new THREE.MeshStandardMaterial({ color: type === "patrol" ? 0x3b82f6 : 0x64748b, metalness: 0.85, roughness: 0.25 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.35 });
      const gold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.3 });
      const eng = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 2.2 });

      if (type === "cargo") {
        const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.6, 11), dark);
        const nose = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.5), metal); nose.position.z = 6;
        g.add(body, nose);
        [[-1.9, -2], [1.9, -2], [-1.9, 2], [1.9, 2]].forEach(([cx, cz]) => {
          const c = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 3.2), gold); c.position.set(cx, 0, cz); g.add(c);
        });
        const th = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 1.0, 10), eng);
        th.rotation.x = Math.PI / 2; th.position.set(0, 0, -6); g.add(th);
      } else if (type === "patrol") {
        const nose = new THREE.Mesh(new THREE.ConeGeometry(2.2, 11, 6), metal); nose.rotation.x = Math.PI / 2;
        const wing = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.4, 3.5), dark); wing.position.z = -1;
        const th = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 1.0, 10), eng);
        th.rotation.x = Math.PI / 2; th.position.set(0, 0, -5.8);
        g.add(nose, wing, th);
      } else {
        const nose = new THREE.Mesh(new THREE.ConeGeometry(1.3, 6.5, 8), metal); nose.rotation.x = Math.PI / 2;
        const wing = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.25, 2.2), dark); wing.position.z = -0.8;
        const th = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 0.8, 10), eng);
        th.rotation.x = Math.PI / 2; th.position.set(0, 0, -3.5);
        g.add(nose, wing, th);
      }
      return g;
    };

    const mkLabel = (txt, col) => {
      const cv = document.createElement("canvas"); cv.width = 360; cv.height = 64;
      const cx = cv.getContext("2d");
      cx.fillStyle = "rgba(5,12,24,0.82)"; cx.fillRect(6, 8, 348, 48);
      cx.strokeStyle = col; cx.lineWidth = 2; cx.strokeRect(6, 8, 348, 48);
      cx.fillStyle = col; cx.font = "bold 19px sans-serif"; cx.textAlign = "center";
      cx.fillText(txt, 180, 39);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
      sp.position.set(0, 5.2, 0); sp.scale.set(16, 2.8, 1);
      return sp;
    };

    const FLEET_SPEC = [
      { name: "🚚 Конвой Гільдії #1", type: "cargo", col: "#fbbf24", spd: 0.24, r: 48, off: 0.0, y: 14 },
      { name: "🚚 Рудовоз «Атлант»", type: "cargo", col: "#fbbf24", spd: 0.21, r: 68, off: 2.1, y: -8 },
      { name: "🛡️ Патруль «Варта-1»", type: "patrol", col: "#38bdf8", spd: 0.32, r: 38, off: 1.0, y: 18 },
      { name: "🛡️ Фрегат «Оріон»", type: "patrol", col: "#38bdf8", spd: 0.29, r: 58, off: 4.2, y: -12 },
      { name: "⚡ Кур'єр «Спалах»", type: "scout", col: "#4ade80", spd: 0.44, r: 44, off: 3.1, y: 22 },
      { name: "⚡ Розвідник «Ксено»", type: "scout", col: "#c084fc", spd: 0.41, r: 78, off: 5.3, y: 6 }
    ];

    const ships = FLEET_SPEC.map((spec, idx) => {
      const mesh = buildNpcShip(spec.type); mesh.scale.set(2.2, 2.2, 2.2);
      mesh.add(mkLabel(spec.name, spec.col));
      scene.add(mesh);
      return { ...spec, mesh, ang: spec.off, idx, lastToll: 0 };
    });

    const hailHud = document.createElement("div");
    hailHud.style.cssText = "display:none;position:fixed;bottom:192px;left:50%;transform:translateX(-50%);background:rgba(5,15,30,0.92);border:1px solid #fbbf24;color:#fef3c7;padding:6px 14px;border-radius:8px;font-family:sans-serif;font-size:12px;font-weight:bold;z-index:2350;cursor:pointer;";
    document.body.appendChild(hailHud);

    const hailNearest = () => {
      const pMesh = window.shipCtrl?.mesh;
      if (!pMesh || window.IS_ON_SURFACE || window.IS_ON_STATION) return;
      const near = ships.find(s => s.mesh.visible && pMesh.position.distanceTo(s.mesh.position) < 55);
      if (!near) return;
      const bonus = near.type === "cargo" ? 40 : 20;
      localStorage.setItem("player_credits", String(Number(localStorage.getItem("player_credits") || 1000) + bonus));
      const lg = document.getElementById("log");
      if (lg) lg.textContent += `\n[РАДІО] ${near.name}: "Вітаємо на орбіті, капітане! Передаємо навігаційні дані (+${bonus} кр)."`;
    };
    hailHud.onclick = hailNearest;
    document.addEventListener("keydown", e => {
      if ((e.key === "v" || e.key === "V" || e.key === "м" || e.key === "М") && document.activeElement?.tagName !== "INPUT") hailNearest();
    });

    const tick = () => {
      requestAnimationFrame(tick);
      const hide = Boolean(window.IS_ON_SURFACE || window.IS_ON_STATION);
      const curSys = Number(window.CURRENT_SYSTEM_IDX || 0);
      const depSt = JSON.parse(localStorage.getItem("deployed_stations") || "[]").filter(d => (d.sysId ?? 0) === curSys);
      const hub = depSt[0] || (curSys === 0 ? { x: 95, y: 10, z: -85 } : { x: 0, y: 10, z: 0 });

      ships.forEach(s => {
        s.mesh.visible = !hide;
        if (hide) return;
        s.ang += s.spd * 0.0045;
        const pm = window.shipCtrl?.mesh?.position; const cx = pm ? pm.x : hub.x, cz = pm ? pm.z : hub.z;
        const nx = cx + Math.cos(s.ang) * s.r;
        const nz = cz + Math.sin(s.ang * 0.85) * s.r;
        const baseY = pm ? pm.y : 10; const ny = baseY + (s.y * 0.4) + Math.sin(s.ang * 2) * 4;
        s.mesh.lookAt(nx, ny, nz);
        s.mesh.position.set(nx, ny, nz);

        if (s.type === "cargo" && depSt.length > 0 && Math.hypot(nx - depSt[0].x, nz - depSt[0].z) < 28 && Date.now() - s.lastToll > 25000) {
          s.lastToll = Date.now();
          localStorage.setItem("player_credits", String(Number(localStorage.getItem("player_credits") || 1000) + 25));
          const lg = document.getElementById("log");
          if (lg) lg.textContent += `\n[СТАНЦІЯ] ${s.name} пройшов докінг на вашій станції: +25 кр мита!`;
        }
      });

      const pMesh = window.shipCtrl?.mesh;
      const near = !hide && pMesh && ships.find(s => pMesh.position.distanceTo(s.mesh.position) < 55);
      if (near) {
        hailHud.style.display = "block";
        hailHud.textContent = `📡 Поруч ${near.name} — Натисніть [V] для виходу на зв'язок`;
      } else {
        hailHud.style.display = "none";
      }
    };
    tick();
  }, 450);
}