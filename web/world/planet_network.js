export function initPlanetNetwork({ THREE, scene, explorer }) {
  const NODES = [
    { name: "Брама 1: Південний Космопорт", x: 0, z: -22, color: 0x38bdf8 },
    { name: "Брама 2: Північна рудна жила", x: 0, z: -650, color: 0xf59e0b },
    { name: "Брама 3: Східний крижаний пік", x: 680, z: -120, color: 0x22d3ee },
    { name: "Брама 4: Південний розлом", x: -150, z: 650, color: 0xa3e635 },
    { name: "Брама 5: Західний аванпост", x: -680, z: 80, color: 0xc084fc }
  ];

  if (window._pGates) window._pGates.forEach(g => scene.remove(g)); window._pGates = []; scene.traverse(o => { if (o.geometry?.type === "TorusGeometry" && !o.parent?.userData?.portal) o.visible = false; }); const gates = window._pGates;
  const mkLabel = (txt, hex) => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 64; const cx = cv.getContext("2d"); cx.fillStyle = "rgba(5,12,24,0.78)"; cx.fillRect(8, 12, 240, 40); cx.strokeStyle = hex; cx.lineWidth = 3; cx.strokeRect(8, 12, 240, 40); cx.fillStyle = "#ffffff"; cx.font = "bold 20px sans-serif"; cx.textAlign = "center"; cx.fillText(txt, 128, 39); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); sp.scale.set(7.5, 1.9, 1); return sp; }; const oreNodes = []; const spawnNodeOres = () => { const pType = (window._curPlanetName || document.body.innerText.match(/ОРБІТА:\s*([^\n(]+)/)?.[1] || "Рудна").toLowerCase(); const sets = pType.includes("вод") || pType.includes("криг") ? [{ c: 0x38bdf8, h: "#38bdf8", n: "Кріо-лід" }, { c: 0x0ea5e9, h: "#0ea5e9", n: "Чиста Вода" }] : pType.includes("біо") || pType.includes("елізіум") ? [{ c: 0x22c55e, h: "#22c55e", n: "Біомаса" }, { c: 0xa3e635, h: "#a3e635", n: "Органіка (Їжа)" }] : pType.includes("газ") || pType.includes("плазм") ? [{ c: 0xc084fc, h: "#c084fc", n: "Гелій-3" }, { c: 0xe879f9, h: "#e879f9", n: "Плазма-ізотоп" }] : [{ c: 0xf97316, h: "#f97316", n: "Залізна руда" }, { c: 0xf59e0b, h: "#f59e0b", n: "Титанова руда" }]; NODES.forEach((n, idx) => { for (let k = 0; k < 8; k++) { const ang = (k / 8) * Math.PI * 2, rad = 18 + (k % 3) * 15, item = sets[(idx + k) % sets.length]; const m = new THREE.Mesh(new THREE.OctahedronGeometry(1.7, 0), new THREE.MeshStandardMaterial({ color: item.c, emissive: item.c, emissiveIntensity: 0.4 })); m.position.set(n.x + Math.cos(ang) * rad, 1.5, n.z + Math.sin(ang) * rad); m.userData.resType = item.n; const lb = mkLabel(item.n, item.h); lb.position.set(m.position.x, 4.1, m.position.z); scene.add(m, lb); oreNodes.push(m); } }); }; spawnNodeOres();
  for (const n of NODES) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.4, 8, 28),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9 })
    );
    const portal = new THREE.Mesh(
      new THREE.CircleGeometry(3.8, 28),
      new THREE.MeshBasicMaterial({ color: n.color, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
    );
    g.add(ring, portal);
    g.position.set(n.x, 4.2, n.z);
    g.scale.setScalar(1.3);
    g.userData = { ...n, portal };
    scene.add(g);
    gates.push(g);
  }

  const mapWrap = document.createElement("div"); mapWrap.id = "planetMapBox";
  mapWrap.style.cssText = "position:fixed;left:12px;top:95px;width:185px;background:rgba(7,13,23,0.9);border:1px solid #2b4c7e;border-radius:8px;padding:7px;z-index:990;font-family:sans-serif;color:#e0f0ff;font-size:11px;display:none;";
  mapWrap.innerHTML = `<div style="text-align:center;color:#4da6ff;font-weight:bold;margin-bottom:4px;">КАРТА ПЛАНЕТИ (2.4 км)</div><canvas id="planetRadar" width="760" height="760" style="width:170px;height:170px;border:1px solid #1e3a5f;border-radius:4px;background:#040811;display:block;margin:0 auto;"></canvas><div style="display:flex;justify-content:space-around;font-size:9px;margin-top:4px;color:#94a3b8;"><span>🟢 Ви</span><span>⚪ Корабель</span><span>🔵 Брама</span><span>💎 Руда</span></div><div id="gateHint" style="text-align:center;color:#ffd166;margin-top:3px;min-height:14px;font-weight:bold;"></div>`;
  document.body.appendChild(mapWrap);

  const canvas = mapWrap.querySelector("#planetRadar");
  const ctx = canvas.getContext("2d");
  const hint = mapWrap.querySelector("#gateHint");
  let cooldown = 0;

  return {
    setVisible(v) { mapWrap.style.display = v ? "block" : "none"; },
    update() {
      if (!window._mapHidden) mapWrap.style.display = "block";
      if (cooldown > 0) cooldown--;

      ctx.clearRect(0, 0, 760, 760); ctx.save(); ctx.scale(760/170, 760/170);
      ctx.strokeStyle = "rgba(56,189,248,0.15)";
      ctx.strokeRect(8, 8, 154, 154);
      ctx.beginPath(); ctx.moveTo(85, 0); ctx.lineTo(85, 170); ctx.moveTo(0, 85); ctx.lineTo(170, 85); ctx.stroke();

      scene.children.forEach(obj => {
        if (obj.visible && obj.geometry && (obj.geometry.type === "OctahedronGeometry" || obj.geometry.type === "DodecahedronGeometry" || obj.geometry.type === "IcosahedronGeometry")) {
          const rx = 85 + (obj.position.x / 1200) * 78;
          const rz = 85 + (obj.position.z / 1200) * 78;
          ctx.fillStyle = "#f472b6";
          ctx.fillRect(rx - 1.5, rz - 1.5, 3, 3);
        }
      });

      const shipObj = scene.children.find(o => o.type === "Group" && Math.abs(o.position.x - 18) < 15 && Math.abs(o.position.z - 14) < 15 && o !== explorer);
      if (shipObj) {
        const sx = 85 + (shipObj.position.x / 1200) * 78;
        const sz = 85 + (shipObj.position.z / 1200) * 78;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.moveTo(sx, sz - 5); ctx.lineTo(sx - 4, sz + 4); ctx.lineTo(sx + 4, sz + 4); ctx.closePath(); ctx.fill();
      }

      for (let i = 0; i < gates.length; i++) {
        const g = gates[i];
        g.userData.portal.rotation.z += 0.025;
        const gx = 85 + (g.position.x / 1200) * 78;
        const gz = 85 + (g.position.z / 1200) * 78;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(gx, gz, 4.5, 0, Math.PI * 2); ctx.stroke();

        const dist = explorer.position.distanceTo(g.position);
        if (dist < 18) hint.textContent = g.userData.name;
        if (dist < 4.8 && cooldown === 0) {
          cooldown = 80;
          const next = gates[(i + 1) % gates.length];
          explorer.position.set(next.position.x, 0, next.position.z + 10);
          hint.textContent = "Телепорт -> " + next.userData.name;
          const lg = document.getElementById("log");
          if (lg) lg.textContent += "\n[ПЛАНЕТАРНА БРАМА] Перехід у: " + next.userData.name;
        }
      }

      const nearOre = oreNodes.find(o => o.visible && explorer.position.distanceTo(o.position) < 9); window._nearOreName = nearOre ? nearOre.userData.resType : null; if (nearOre) hint.textContent = "[E] Видобути: " + nearOre.userData.resType; const px = 85 + (explorer.position.x / 1200) * 78;
      const pz = 85 + (explorer.position.z / 1200) * 78;
      const pulse = 3.5 + Math.sin(Date.now() * 0.008) * 1.2;
      ctx.fillStyle = "#22c55e";
      ctx.beginPath(); ctx.arc(px, pz, pulse, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  };
}