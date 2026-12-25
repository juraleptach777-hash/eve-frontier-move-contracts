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
      } else if (type === "patrol") {
        const nose = new THREE.Mesh(new THREE.ConeGeometry(2.2, 11, 6), metal); nose.rotation.x = Math.PI / 2;
        const wing = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.4, 3.5), dark); wing.position.z = -1;
        g.add(nose, wing);
      } else {
        const nose = new THREE.Mesh(new THREE.ConeGeometry(1.3, 6.5, 8), metal); nose.rotation.x = Math.PI / 2;
        const wing = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.25, 2.2), dark); wing.position.z = -0.8;
        g.add(nose, wing);
      }
      const th = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 1.0, 10), eng);
      th.rotation.x = Math.PI / 2; th.position.set(0, 0, -4.5);
      g.add(th);
      g.scale.set(2.0, 2.0, 2.0);
      return g;
    };

    const mkSprite = () => {
      const cv = document.createElement("canvas"); cv.width = 440; cv.height = 72;
      const tex = new THREE.CanvasTexture(cv);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.position.set(0, 6.2, 0); sp.scale.set(20, 3.3, 1);
      return { sp, cv, tex };
    };

    const drawStatus = (ui, name, status, col) => {
      const cx = ui.cv.getContext("2d");
      cx.clearRect(0, 0, 440, 72);
      cx.fillStyle = "rgba(5,12,24,0.85)"; cx.fillRect(6, 6, 428, 60);
      cx.strokeStyle = col; cx.lineWidth = 2.5; cx.strokeRect(6, 6, 428, 60);
      cx.fillStyle = col; cx.font = "bold 18px sans-serif"; cx.textAlign = "center";
      cx.fillText(name, 220, 31);
      cx.fillStyle = "#e2e8f0"; cx.font = "15px sans-serif";
      cx.fillText(status, 220, 54);
      ui.tex.needsUpdate = true;
    };

    const getWaypoints = () => {
      const pts = [];
      scene.traverse(o => {
        if (o.isMesh && o.geometry?.type === "SphereGeometry" && (o.geometry.parameters?.radius || 0) >= 8 && (o.geometry.parameters?.radius || 0) < 150) {
          pts.push({ pos: o.position.clone(), r: o.geometry.parameters.radius, kind: "planet" });
        }
      });
      const curSys = Number(window.CURRENT_SYSTEM_IDX || 0);
      const depSt = JSON.parse(localStorage.getItem("deployed_stations") || "[]").filter(d => (d.sysId ?? 0) === curSys);
      depSt.forEach(s => pts.push({ pos: new THREE.Vector3(s.x, s.y, s.z), r: 32, kind: "player_station" }));
      if (curSys === 0) pts.push({ pos: new THREE.Vector3(95, 10, -85), r: 32, kind: "station" });
      if (!pts.length) pts.push({ pos: new THREE.Vector3(0, 10, 0), r: 30, kind: "planet" }, { pos: new THREE.Vector3(140, 15, -120), r: 30, kind: "station" });
      return pts;
    };

    const AGENTS = [
      { name: "🚚 Рудовоз «Атлант»", type: "cargo", col: "#fbbf24", spd: 0.42 },
      { name: "🚚 Конвой Гільдії #1", type: "cargo", col: "#fbbf24", spd: 0.38 },
      { name: "⛏️ Шахтар «Кобальт»", type: "scout", col: "#4ade80", spd: 0.55 },
      { name: "⛏️ Старатель «Титан»", type: "scout", col: "#34d399", spd: 0.52 },
      { name: "🛡️ Патруль «Варта-1»", type: "patrol", col: "#38bdf8", spd: 0.48 },
      { name: "⚡ Торговець «Оріон»", type: "patrol", col: "#c084fc", spd: 0.58 }
    ];

    const beamMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.75 });
    const bots = AGENTS.map((a, i) => {
      const mesh = buildNpcShip(a.type);
      const ui = mkSprite();
      mesh.add(ui.sp);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.6, 1, 8), beamMat);
      beam.visible = false;
      scene.add(mesh, beam);
      mesh.position.set(-120 + i * 55, 12 + (i % 3) * 14, -90 + (i % 2) * 110);
      return { ...a, mesh, ui, beam, state: "fly_mine", target: null, cargo: 0, timer: 0, lastTxt: "" };
    });

    const hailHud = document.createElement("div");
    hailHud.style.cssText = "display:none;position:fixed;bottom:192px;left:50%;transform:translateX(-50%);background:rgba(5,15,30,0.92);border:1px solid #fbbf24;color:#fef3c7;padding:6px 14px;border-radius:8px;font-family:sans-serif;font-size:12px;font-weight:bold;z-index:2350;cursor:pointer;";
    document.body.appendChild(hailHud);

    const hailNearest = () => {
      const pMesh = window.shipCtrl?.mesh;
      if (!pMesh || window.IS_ON_SURFACE || window.IS_ON_STATION) return;
      const near = bots.find(b => b.mesh.visible && pMesh.position.distanceTo(b.mesh.position) < 65);
      if (!near) return;
      const bonus = 35;
      localStorage.setItem("player_credits", String(Number(localStorage.getItem("player_credits") || 1000) + bonus));
      const lg = document.getElementById("log");
      if (lg) lg.textContent += `\n[РАДІО] ${near.name}: "Везем партію руди (${near.cargo}% трюму)! Тримайте частку за супровід (+${bonus} кр)."`;
    };
    hailHud.onclick = hailNearest;
    document.addEventListener("keydown", e => {
      if ((e.key === "v" || e.key === "V" || e.key === "м" || e.key === "М") && document.activeElement?.tagName !== "INPUT") hailNearest();
    });

    const pickTarget = (wps, kindPref, idx) => {
      const list = wps.filter(w => w.kind === kindPref);
      const pool = list.length ? list : wps;
      return pool[idx % pool.length];
    };

    const tick = () => {
      requestAnimationFrame(tick);
      const hide = Boolean(window.IS_ON_SURFACE || window.IS_ON_STATION);
      const wps = getWaypoints();

      bots.forEach((b, i) => {
        b.mesh.visible = !hide;
        if (hide) { b.beam.visible = false; return; }

        if (!b.target) {
          const wantStation = b.state === "fly_sell";
          const wp = wantStation ? (pickTarget(wps, "player_station", i) || pickTarget(wps, "station", i)) : pickTarget(wps, "planet", i + Math.floor(Date.now() / 15000));
          const ang = (i * 1.3) + Math.random() * 0.8;
          b.target = {
            pos: wp.pos.clone().add(new THREE.Vector3(Math.cos(ang) * (wp.r + 24), 8 + (i % 3) * 6, Math.sin(ang) * (wp.r + 24))),
            core: wp.pos.clone(),
            kind: wp.kind
          };
        }

        let stTxt = "";
        if (b.state === "mining") {
          b.timer += 1;
          b.cargo = Math.min(100, Math.round((b.timer / 240) * 100));
          stTxt = `⛏️ Видобуток руди (${b.cargo}%)`;
          b.mesh.lookAt(b.target.core);
          const dist = b.mesh.position.distanceTo(b.target.core);
          b.beam.visible = true;
          b.beam.scale.set(1, dist, 1);
          b.beam.position.copy(b.mesh.position).lerp(b.target.core, 0.5);
          b.beam.lookAt(b.target.core);
          b.beam.rotateX(Math.PI / 2);
          if (b.timer >= 240) {
            b.beam.visible = false;
            b.state = "fly_sell";
            b.target = null;
            b.timer = 0;
          }
        } else {
          b.beam.visible = false;
          const toT = b.target.pos.clone().sub(b.mesh.position);
          const d = toT.length();
          if (d > 4) {
            toT.normalize().multiplyScalar(b.spd);
            b.mesh.position.add(toT);
            b.mesh.lookAt(b.target.pos);
            stTxt = b.state === "fly_sell" ? `🛸 Рейс на станцію (Трюм ${b.cargo}%)` : `✈️ Політ до родовища`;
          } else {
            if (b.state === "fly_mine") {
              b.state = "mining";
              b.timer = 0;
            } else {
              if (b.target.kind === "player_station") {
                localStorage.setItem("player_credits", String(Number(localStorage.getItem("player_credits") || 1000) + 35));
                const lg = document.getElementById("log");
                if (lg) lg.textContent += `\n[ТОРГІВЛЯ NPC] ${b.name} продав руду на вашій станції: +35 кр мита!`;
              }
              b.cargo = 0;
              b.state = "fly_mine";
              b.target = null;
            }
          }
        }

        if (stTxt && stTxt !== b.lastTxt) {
          b.lastTxt = stTxt;
          drawStatus(b.ui, b.name, stTxt, b.col);
        }
      });

      const pMesh = window.shipCtrl?.mesh;
      const near = !hide && pMesh && bots.find(b => pMesh.position.distanceTo(b.mesh.position) < 65);
      if (near) {
        hailHud.style.display = "block";
        hailHud.textContent = `📡 Поруч ${near.name} — Натисніть [V] для радіозв'язку`;
      } else {
        hailHud.style.display = "none";
      }
    };
    tick();
  }, 450);
}