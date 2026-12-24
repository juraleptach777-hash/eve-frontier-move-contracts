export function initShip({ THREE, scene, camera }, keys, resources, suits, stations, mouseMining, drones, alienRaces) {
  const ship = new THREE.Group();
  const hullGroup = new THREE.Group();
  ship.add(hullGroup, suits.mesh);
  ship.position.set(0, 14, 62);
  scene.add(ship);

  const shipClasses = [
    { id: 'saucer', baseName: 'Перехоплювач', tonnage: '50т', icon: '🛸', speedMult: 1.6, turnMult: 1.5, mineMult: 1, dmgMult: 1, maxCargo: 50 },
    { id: 'barge', baseName: 'Баржа', tonnage: '300т', icon: '⛏️', speedMult: 0.9, turnMult: 0.85, mineMult: 2, dmgMult: 1, maxCargo: 300 },
    { id: 'cruiser', baseName: 'Крейсер', tonnage: '800т', icon: '⚔️', speedMult: 1.15, turnMult: 1.0, mineMult: 1, dmgMult: 2, maxCargo: 150 },
    { id: 'dreadnought', baseName: 'Дредноут', tonnage: '2500т', icon: '🚢', speedMult: 0.65, turnMult: 0.6, mineMult: 2, dmgMult: 3, maxCargo: 1000 }
  ];
  let classIdx = 0;
  let flames = new Array();
  let spinRing = null;

  const getShipTitle = (cls) => {
    const r = alienRaces ? alienRaces.getCurrent() : null;
    const raceShort = r ? r.name.split(' ').pop() : 'Флоту';
    return `${cls.icon} ${cls.baseName} [${raceShort}] (${cls.tonnage})`;
  };

  const buildShipMesh = (cls) => {
    while (hullGroup.children.length > 0) hullGroup.remove(hullGroup.children[0]);
    flames = new Array();
    spinRing = null;

    const r = alienRaces ? alienRaces.getCurrent() : { id: 'xeno', bodyCol: 0x06b6d4, headCol: 0x22d3ee, packCol: 0x38bdf8 };
    const isBioCrystal = ['xeno', 'psionic', 'symbiont', 'archon'].includes(r.id);

    const hullPrimary = new THREE.MeshStandardMaterial({ color: r.bodyCol, metalness: isBioCrystal ? 0.45 : 0.82, roughness: 0.28, flatShading: true });
    const hullSecondary = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.25, flatShading: true });
    const accentMat = new THREE.MeshStandardMaterial({ color: r.packCol, emissive: r.bodyCol, emissiveIntensity: 0.35, metalness: 0.6, flatShading: true });
    const glowMat = new THREE.MeshStandardMaterial({ color: r.headCol, emissive: r.headCol, emissiveIntensity: 0.8, metalness: 0.9 });
    const flameMat = new THREE.MeshBasicMaterial({ color: r.headCol });

    const addFlame = (x, y, z, rad = 0.28, len = 1.3) => {
      const f = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 8), flameMat);
      f.rotation.x = -Math.PI / 2;
      f.position.set(x, y, z);
      hullGroup.add(f);
      flames.push({ mesh: f, mat: flameMat, baseCol: r.headCol });
    };

    // Унікальні расові крила/кристали для кожної раси
    const addRaceOrnaments = (spanX, posZ) => {
      if (isBioCrystal) {
        for (const side of [-1, 1]) {
          const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), glowMat);
          crystal.scale.set(0.6, 0.6, 2.2);
          crystal.position.set(side * spanX, 0.2, posZ);
          hullGroup.add(crystal);
        }
      } else {
        for (const side of [-1, 1]) {
          const blade = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.6, 4), accentMat);
          blade.rotation.x = Math.PI / 2;
          blade.position.set(side * spanX, 0, posZ + 0.8);
          hullGroup.add(blade);
        }
      }
    };

    if (cls.id === 'saucer') {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.6, 0.45, 24), hullPrimary);
      const bottom = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 0.9, 0.35, 24), hullSecondary);
      bottom.position.y = -0.35;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), glowMat);
      dome.position.y = 0.25;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.09, 8, 32), flameMat);
      rim.rotation.x = Math.PI / 2;
      hullGroup.add(disc, bottom, dome, rim);
      addRaceOrnaments(2.3, 0);
      addFlame(-0.9, -0.1, -2.3, 0.22, 1.1);
      addFlame(0.9, -0.1, -2.3, 0.22, 1.1);
    } else if (cls.id === 'barge') {
      const spine = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.2, 6.2), hullSecondary);
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.4), hullPrimary);
      bridge.position.set(0, 0.7, -2.0);
      const drillHead = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.5, 1.2, 8), glowMat);
      drillHead.rotation.x = Math.PI / 2; drillHead.position.z = 3.4;
      hullGroup.add(spine, bridge, drillHead);
      for (const side of [-1.05, 1.05]) {
        for (const zPos of [-0.6, 1.2]) {
          const pod = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 1.4), accentMat);
          pod.position.set(side, 0, zPos);
          hullGroup.add(pod);
        }
      }
      addRaceOrnaments(1.6, 1.5);
      addFlame(-0.45, 0, -3.6, 0.35, 1.6);
      addFlame(0.45, 0, -3.6, 0.35, 1.6);
    } else if (cls.id === 'cruiser') {
      const hull = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6.8, 4), hullPrimary);
      hull.rotation.x = Math.PI / 2; hull.scale.set(1.5, 1, 0.45);
      const tower = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 1.6), hullSecondary);
      tower.position.set(0, 0.55, -1.5);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 0.2), glowMat);
      visor.position.set(0, 0.75, -0.68);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 1.8), hullSecondary);
      wingL.position.set(0, 0, -1.2);
      hullGroup.add(hull, tower, visor, wingL);
      addRaceOrnaments(2.3, -0.8);
      for (const x of [-0.8, -0.3, 0.3, 0.8]) addFlame(x, 0, -3.8, 0.22, 1.5);
    } else {
      const core = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 9.5, 12), hullSecondary);
      core.rotation.x = Math.PI / 2;
      const armor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 6.5), hullPrimary);
      const prow = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.8, 6), accentMat);
      prow.rotation.x = Math.PI / 2; prow.position.z = 5.8;
      spinRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.32, 8, 28), glowMat);
      spinRing.position.z = -1.0;
      hullGroup.add(core, armor, prow, spinRing);
      addRaceOrnaments(2.1, 2.5);
      for (const x of [-1.1, 0, 1.1]) {
        for (const y of [-0.5, 0.5]) addFlame(x, y, -5.3, 0.35, 2.0);
      }
    }

    const btn = document.getElementById('shipBtn');
    if (btn) btn.textContent = getShipTitle(cls);
  };

  buildShipMesh(shipClasses[classIdx]);

  const laserMat = new THREE.LineBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0 });
  const laserGeo = new THREE.BufferGeometry().setFromPoints(new Array(new THREE.Vector3(), new THREE.Vector3()));
  scene.add(new THREE.Line(laserGeo, laserMat));

  let autoLaserTimer = 0, gateCooldown = 0, mineTick = 0, hitTick = 0;

  window.TARGET_PLANET = null;
  window.pointShipToTarget = () => {
    if (!window.TARGET_PLANET) return;
    const p = window.TARGET_PLANET.position;
    ship.lookAt(p.x, p.y, p.z);
  };
  window.getTargetTelemetry = () => {
    if (!window.TARGET_PLANET) return null;
    const p = window.TARGET_PLANET.position;
    const dx = p.x - ship.position.x;
    const dy = p.y - ship.position.y;
    const dz = p.z - ship.position.z;
    const dist = Math.round(Math.sqrt(dx * dx + dy * dy + dz * dz));
    return { name: window.TARGET_PLANET.name, dist, planet: window.TARGET_PLANET };
  };
  window.onSystemJump = (sys, planet) => { if (planet) window.TARGET_PLANET = planet; if (planet) { ship.position.set(planet.position.x + 85, planet.position.y + 15, planet.position.z + 85); } else { ship.position.set(sys.coords.x, 30, sys.coords.z); } suits.activateShield(); };
  return {
    mesh: ship,
    rebuildForRace() { buildShipMesh(shipClasses[classIdx]); },
    getCurrentClass: () => shipClasses[classIdx],
    nextClass() {
      classIdx = (classIdx + 1) % shipClasses.length;
      const cls = shipClasses[classIdx];
      buildShipMesh(cls);
      suits.activateShield();
      const logEl = document.getElementById("log");
      if (logEl) {
        logEl.textContent += `\n🚀 Корабель: ${getShipTitle(cls)} | Трюм: ${cls.maxCargo}т | Шкода ×${cls.dmgMult} | Бур ×${cls.mineMult}`;
        logEl.scrollTop = logEl.scrollHeight;
      }
      return cls;
    },
    fireLaser() { autoLaserTimer = 140; },
    update() {
      const cls = shipClasses[classIdx];
      const r = alienRaces ? alienRaces.getCurrent() : { speedMult: 1, mineMult: 1, dmgMult: 1 };
      const speed = (keys.boost ? 0.65 : 0.28) * cls.speedMult * (r.speedMult || 1);
      const turn = 0.032 * cls.turnMult;

      if (keys.left) ship.rotation.y += turn;
      if (keys.right) ship.rotation.y -= turn;
      if (keys.forward) ship.translateZ(speed);
      if (keys.back) ship.translateZ(-speed * 0.6);
      if (keys.up) ship.position.y += speed * 0.7;
      if (keys.down) ship.position.y -= speed * 0.7;

      if (spinRing) spinRing.rotation.z += 0.015;
      for (const f of flames) {
        f.mat.color.setHex(keys.boost ? 0xf97316 : f.baseCol);
        f.mesh.scale.set(keys.boost ? 1.4 : 1, keys.boost ? 2.2 : 1.1, keys.boost ? 1.4 : 1);
      }

      if (gateCooldown > 0) gateCooldown--;
      else if (stations && stations.gates) {
        for (let i = 0; i < stations.gates.length; i++) {
          const gate = stations.gates[i];
          if (ship.position.distanceTo(gate.position) < (gate.userData.radius || 9) + 2.5) {
            gateCooldown = 150;
            const target = gate.userData.targetPos;
        if (gate.userData.gateType === "SMALL_SURFACE_GATE" && window.enterPlanetSurface) {
          window.enterPlanetSurface(gate.userData.planetName, gate.userData.planetColor);
          break;
        }
        if (target) {
          ship.position.set(target[0], target[1], target[2]);
        } else {
          const nextGate = stations.gates[(i + 1) % stations.gates.length];
          ship.position.copy(nextGate.position);
        }
        ship.translateZ((gate.userData.radius || 9) + 12);
        suits.activateShield();
        const logEl = document.getElementById("log");
        if (logEl) { logEl.textContent += "\n[БРАМА] " + gate.userData.name; logEl.scrollTop = logEl.scrollHeight; }
        break;
          }
        }
      }

      const mode = mouseMining ? mouseMining.getMode() : 'mining';
      const firing = mouseMining ? mouseMining.isFiring() : false;
      const totalDmg = (cls.dmgMult || 1) * (r.dmgMult || 1);
      const totalMine = (cls.mineMult || 1) * (r.mineMult || 1);

      if (mode === 'weapon' && (firing || keys.fire)) {
        laserMat.color.setHex(0xef4444);
        const targetDrone = (mouseMining && drones) ? mouseMining.getTarget(ship.position, drones.list.filter(d => d.visible), 95) : null;
        const aim = targetDrone ? targetDrone.position.clone() : (mouseMining ? mouseMining.getAimPoint(110) : new THREE.Vector3(0, 0, 80).applyMatrix4(ship.matrixWorld));
        laserGeo.setFromPoints(new Array(ship.position.clone(), aim));
        laserMat.opacity = (Date.now() % 120 > 40) ? 1.0 : 0.25;
        if (targetDrone && ++hitTick % 15 === 0) {
for (let d = 0; d < totalDmg; d++) drones.damageDrone(targetDrone, (name) => mouseMining.addKill(name));
}
} else {
const rock = (mode === 'mining' && mouseMining) ? mouseMining.getTarget(ship.position, resources.list, 75) : null;
if (rock || autoLaserTimer > 0) {
if (autoLaserTimer > 0) autoLaserTimer--;
laserMat.color.setHex(0xf97316);
const target = rock || resources.getNearest(ship.position);
laserGeo.setFromPoints(new Array(ship.position.clone(), target.position.clone()));
laserMat.opacity = 0.95;
if (++mineTick % 25 === 0 && mouseMining) {
for (let m = 0; m < totalMine; m++) mouseMining.addCargo(target.userData.resourceName, target.userData.planetName);
}
} else { laserMat.opacity = 0; mineTick = 0; }
}
suits.update();
const camDist = cls.id === 'dreadnought' ? 22 : (cls.id === 'cruiser' || cls.id === 'barge' ? 16 : 13);
const off = mouseMining ? mouseMining.getCameraOffset(camDist, 4.2, ship.rotation.y) : new THREE.Vector3(0, 4.2, -camDist);
camera.position.lerp(ship.position.clone().add(off), 0.12);
camera.lookAt(ship.position);
}
};
}