export function initStationCrew() {
  const wait = setInterval(() => {
    const THREE = window.THREE, core = window._threeCore, scene = core?.scene;
    if (!THREE || !scene) return;
    let deck = null, walker = null;
    scene.traverse(o => {
      if (o.type === "Group" && Math.abs(o.position.y - 900) < 0.2) deck = o;
      if (o.type === "Group" && Math.abs(o.position.y - 900.5) < 0.2) walker = o;
    });
    if (!deck || !walker) return;
    clearInterval(wait);

    const buildAstronaut = (suitCol, visorCol) => {
      const g = new THREE.Group();
      const sMat = new THREE.MeshStandardMaterial({ color: suitCol, metalness: 0.55, roughness: 0.3 });
      const dMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.35 });
      const vMat = new THREE.MeshStandardMaterial({ color: visorCol, emissive: visorCol, emissiveIntensity: 1.8 });

      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.55), sMat);
      torso.position.y = 1.65;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), sMat);
      head.position.y = 2.62;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.32, 0.35), vMat);
      visor.position.set(0, 2.62, 0.28);

      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.95, 0.38), dMat);
      pack.position.set(0, 1.75, -0.42);
      const thrL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.25, 10), vMat);
      thrL.position.set(-0.2, 1.22, -0.42);
      const thrR = thrL.clone(); thrR.position.x = 0.2;

      const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.75, 6, 10), sMat);
      armL.position.set(-0.68, 1.65, 0);
      const armR = armL.clone(); armR.position.x = 0.68;

      const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.85, 6, 10), dMat);
      legL.position.set(-0.26, 0.62, 0);
      const legR = legL.clone(); legR.position.x = 0.26;

      g.add(torso, head, visor, pack, thrL, thrR, armL, armR, legL, legR);
      g.userData = { armL, armR, legL, legR };
      return g;
    };

    while (walker.children.length) walker.remove(walker.children[0]);
    const playerRig = buildAstronaut(0xf8fafc, 0x38bdf8);
    walker.add(playerRig);

    const npcs = [
      { id: "cmd", name: "Командир Вектор", role: "Охоронець / Штаб", x: 0, z: -33, col: 0x3b82f6, vis: 0xfacc15, text: "Вітаю на борту, пілоте! Скоро тут з'являться бойові контракти на зачистку секторів від піратів та охорону брам.", req: "Побудувати 1 Оборонну турель" },
      { id: "trd", name: "Торговець Кай", role: "Гільдія Торгівлі", x: -25, z: -22, col: 0x10b981, vis: 0x38bdf8, text: "Шукаю надійних перевізників! Незабаром відкриємо термінові замовлення на доставку Гелію-3 та Титанової руди між системами.", req: "Накопичити 50 од. Залізної руди" },
      { id: "eng", name: "Інженер Нова", role: "Головний Механік", x: 25, z: -22, col: 0xf59e0b, vis: 0xe879f9, text: "Твоя станція працює стабільно. У наступному оновленні я видаватиму креслення рідкісних модулів за виконання інженерних квестів!", req: "Покращити бур до MK-2" }
    ];

    const npcMeshes = [];
    npcs.forEach(n => {
      const rig = buildAstronaut(n.col, n.vis);
      rig.position.set(n.x, 0.5, n.z);
      const cv = document.createElement("canvas"); cv.width = 320; cv.height = 72;
      const cx = cv.getContext("2d"); cx.fillStyle = "rgba(5,12,24,0.88)"; cx.fillRect(6, 6, 308, 60);
      cx.strokeStyle = "#ffd166"; cx.lineWidth = 3; cx.strokeRect(6, 6, 308, 60);
      cx.fillStyle = "#ffd166"; cx.font = "bold 19px sans-serif"; cx.textAlign = "center"; cx.fillText(n.name, 160, 32);
      cx.fillStyle = "#94a3b8"; cx.font = "15px sans-serif"; cx.fillText("[E] Поговорити (" + n.role + ")", 160, 54);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
      sp.position.set(0, 3.8, 0); sp.scale.set(8.5, 1.9, 1);
      rig.add(sp);
      if (rig.parent) rig.parent.remove(rig); deck.add(rig);
      npcMeshes.push({ data: n, worldPos: new THREE.Vector3(n.x, 900.5, n.z), rig });
    });

    const dlg = document.createElement("div");
    dlg.style.cssText = "display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,440px);background:rgba(6,13,26,0.97);border:2px solid #ffd166;border-radius:12px;padding:16px;z-index:2750;color:#e0f0ff;font-family:sans-serif;box-shadow:0 0 35px rgba(0,0,0,0.95);";
    document.body.appendChild(dlg);

    const openNpc = (n) => {
      const accepted = localStorage.getItem("quest_" + n.id) === "1";
      dlg.style.display = "block";
      dlg.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><b style="color:#ffd166;font-size:15px;">🧑‍🚀 ${n.name}</b><button id="closeNpc" style="background:#1e293b;color:#f87171;border:1px solid #f87171;border-radius:4px;padding:2px 8px;cursor:pointer;">✕</button></div><div style="color:#38bdf8;font-size:11px;margin-bottom:8px;">Роль: ${n.role}</div><p style="color:#e2e8f0;font-size:12px;line-height:1.5;background:#0f172a;padding:10px;border-radius:6px;margin:0 0 10px 0;">"${n.text}"</p><div style="background:#050a14;border:1px solid #1e3a5f;padding:8px;border-radius:6px;font-size:11px;margin-bottom:10px;">📜 <b>Підготовка до квесту:</b> ${n.req}</div><button id="accNpcBtn" style="width:100%;background:${accepted ? "#15803d" : "#0284c7"};color:#fff;border:none;border-radius:6px;padding:8px;font-weight:bold;cursor:pointer;">${accepted ? "✅ Завдання зафіксовано в журналі" : "🤝 Записатися на квест"}</button>`;
      dlg.querySelector("#closeNpc").onclick = () => { dlg.style.display = "none"; };
      dlg.querySelector("#accNpcBtn").onclick = () => { localStorage.setItem("quest_" + n.id, "1"); openNpc(n); };
    };

    document.addEventListener("keydown", e => {
      if (window.IS_ON_STATION && (e.key === "e" || e.key === "E" || e.key === "у" || e.key === "У") && document.activeElement?.tagName !== "INPUT") {
        const near = npcMeshes.find(m => walker.position.distanceTo(m.worldPos) < 6.5);
        if (near) openNpc(near.data);
      }
    });

    let lastPos = walker.position.clone(), stepT = 0;
    const anim = () => {
      requestAnimationFrame(anim);
      if (!window.IS_ON_STATION) return;
      const moved = walker.position.distanceTo(lastPos);
      lastPos.copy(walker.position);
      const { armL, armR, legL, legR } = playerRig.userData;
      if (moved > 0.01) {
        stepT += 0.25;
        legL.rotation.x = Math.sin(stepT) * 0.6;
        legR.rotation.x = -Math.sin(stepT) * 0.6;
        armL.rotation.x = -Math.sin(stepT) * 0.45;
        armR.rotation.x = Math.sin(stepT) * 0.45;
      } else {
        legL.rotation.x = legR.rotation.x = armL.rotation.x = armR.rotation.x = 0;
      }
      npcMeshes.forEach(m => { m.rig.position.set(m.data.x, 0.5, m.data.z); m.rig.rotation.set(0, Math.atan2(walker.position.x - m.data.x, walker.position.z - m.data.z), 0); m.rig.traverse(ch => { ch.frustumCulled = false; }); });
    };
    anim();
  }, 400);
}