export function initShipModels() {
  const wait = setInterval(() => {
    const THREE = window.THREE, core = window._threeCore, scene = core?.scene;
    const shipCtrl = window.shipCtrl || { mesh: scene?.children?.find(o => o.type === "Group" && o.position.length() > 0 && o.position.y < 500) };
    if (!THREE || !scene || !shipCtrl?.mesh) return;
    clearInterval(wait);

    const buildHull = (cls) => {
      const g = new THREE.Group();
      const metal = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.25 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.35 });
      const gold = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.75, roughness: 0.3 });
      const glow = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 2.2 });
      const eng = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 2.4 });

      if (cls === "cargo") {
        const spine = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 12), dark);
        const nose = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 3), metal); nose.position.z = -6.5;
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 1.4), glow); cab.position.set(0, 0.9, -6.8);
        g.add(spine, nose, cab);
        [[-2.1, -2.5], [2.1, -2.5], [-2.1, 1.8], [2.1, 1.8]].forEach(([cx, cz]) => {
          const box = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 3.6), gold);
          box.position.set(cx, 0, cz); g.add(box);
        });
        [-1.3, 1.3].forEach(ex => {
          const th = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 1.2, 12), eng);
          th.rotation.x = Math.PI / 2; th.position.set(ex, 0, 6.4); g.add(th);
        });
      } else if (cls === "med") {
        const body = new THREE.Mesh(new THREE.ConeGeometry(2.6, 13, 6), metal); body.rotation.x = -Math.PI / 2;
        const wing = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.45, 4.2), dark); wing.position.z = 1.5;
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 3.5), metal); bridge.position.set(0, 1.2, 1.2);
        const vis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 1.2), glow); vis.position.set(0, 1.35, -0.4);
        const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 8), glow); stripL.position.set(-1.6, 0.4, 0.5);
        const stripR = stripL.clone(); stripR.position.x = 1.6;
        g.add(body, wing, bridge, vis, stripL, stripR);
        [-1.5, 0, 1.5].forEach(ex => {
          const th = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 1.1, 12), eng);
          th.rotation.x = Math.PI / 2; th.position.set(ex, 0, 6.8); g.add(th);
        });
      } else if (cls === "titan") {
        const hullL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 19), metal); hullL.position.x = -2.4;
        const hullR = hullL.clone(); hullR.position.x = 2.4;
        const center = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 16), dark);
        const prow = new THREE.Mesh(new THREE.ConeGeometry(4.2, 6, 4), metal); prow.rotation.x = -Math.PI / 2; prow.rotation.y = Math.PI / 4; prow.position.z = -10.5;
        const tower = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 4.5), metal); tower.position.set(0, 2.5, 2.5);
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 1.5), glow); bridge.position.set(0, 3.0, 0.2);
        const coreLine = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 15), glow); coreLine.position.set(0, 1.8, -1);
        g.add(hullL, hullR, center, prow, tower, bridge, coreLine);
        [-2.4, -0.9, 0.9, 2.4].forEach(ex => {
          const th = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.0, 1.5, 14), eng);
          th.rotation.x = Math.PI / 2; th.position.set(ex, 0, 9.8); g.add(th);
        });
      } else {
        const nose = new THREE.Mesh(new THREE.ConeGeometry(1.5, 7.5, 8), metal); nose.rotation.x = -Math.PI / 2;
        const wings = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.3, 2.6), dark); wings.position.z = 1.0;
        const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.55, 1.8), glow); cockpit.position.set(0, 0.75, -0.6);
        g.add(nose, wings, cockpit);
        [-0.7, 0.7].forEach(ex => {
          const th = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.5, 0.8, 10), eng);
          th.rotation.x = Math.PI / 2; th.position.set(ex, 0, 4.0); g.add(th);
        });
      }
      return g;
    };

    const MAP = {
      "Легкий корабель": "light",
      "Вантажний корабель": "cargo",
      "Середній крейсер": "med",
      "Важкий ТИТАН": "titan"
    };

    window.applyShipClassModel = (clsKey, labelName) => {
      const m = shipCtrl.mesh;
      if (!m) return;
      while (m.children.length) m.remove(m.children[0]);
      m.add(buildHull(clsKey));
      localStorage.setItem("active_ship_class", clsKey);
      if (labelName) {
        localStorage.setItem("active_ship_name", labelName);
        const lg = document.getElementById("log");
        if (lg) lg.textContent += `\n[ФЛОТ] Активний корабель змінено на: "${labelName}"!`;
      }
    };

    const savedCls = localStorage.getItem("active_ship_class");
    if (savedCls) window.applyShipClassModel(savedCls);

    setInterval(() => {
      const cg = document.getElementById("cargoModal");
      if (cg && cg.style.display === "block") {
        cg.querySelectorAll("span").forEach(sp => {
          const txt = (sp.textContent || "").trim();
          const key = MAP[txt];
          if (key && !sp.parentElement.querySelector(".fly-ship-btn")) {
            const btn = document.createElement("button");
            btn.className = "fly-ship-btn";
            btn.textContent = "🚀 Пілотувати";
            btn.style.cssText = "background:#0284c7;color:#fff;border:none;border-radius:3px;padding:2px 6px;cursor:pointer;font-size:10px;font-weight:bold;margin-right:3px;";
            btn.onclick = () => window.applyShipClassModel(key, txt);
            sp.parentElement.querySelector("div")?.prepend(btn);
          }
        });
      }
      document.querySelectorAll("select").forEach(sel => {
        if (sel.dataset.shipHooked) return;
        const opts = Array.from(sel.options).map(o => o.textContent || "");
        if (opts.some(t => t.includes("Перехоплювач") || t.includes("ТИТАН") || t.includes("Вантажний"))) {
          sel.dataset.shipHooked = "1";
          sel.addEventListener("change", () => {
            const t = sel.options[sel.selectedIndex]?.textContent || "";
            if (t.includes("ТИТАН")) window.applyShipClassModel("titan", "Важкий ТИТАН");
            else if (t.includes("Середній") || t.includes("Крейсер")) window.applyShipClassModel("med", "Середній крейсер");
            else if (t.includes("Вантажний")) window.applyShipClassModel("cargo", "Вантажний корабель");
            else window.applyShipClassModel("light", "Легкий корабель");
          });
        }
      });
    }, 350);
  }, 400);
}