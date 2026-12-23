export function initShip({ THREE, scene, camera }, keys, resources, suits, stations, mouseMining, drones, alienRaces) {
  const ship = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.2, 6), new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.6, roughness: 0.25, flatShading: true }));
  hull.rotation.x = Math.PI / 2;
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.4, 1.2), new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.9, roughness: 0.1 }));
  cockpit.position.set(0, 0.38, 0.1);
  const wings = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.9), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 }));
  wings.position.z = -0.3;
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.4, 8), flameMat);
  flame.rotation.x = -Math.PI / 2; flame.position.z = -2.1;
  ship.add(hull, cockpit, wings, flame, suits.mesh);
  ship.position.set(0, 14, 62);
  scene.add(ship);

  const laserMat = new THREE.LineBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0 });
  const laserGeo = new THREE.BufferGeometry().setFromPoints(new Array(new THREE.Vector3(), new THREE.Vector3()));
  scene.add(new THREE.Line(laserGeo, laserMat));

  let autoLaserTimer = 0, gateCooldown = 0, mineTick = 0, hitTick = 0;

  return {
    mesh: ship,
    fireLaser() { autoLaserTimer = 140; },
    update() {
      const r = alienRaces ? alienRaces.getCurrent() : { speedMult: 1, mineMult: 1, dmgMult: 1 }; const speed = (keys.boost ? 0.65 : 0.28) * r.speedMult;
      if (keys.left) ship.rotation.y += 0.032;
      if (keys.right) ship.rotation.y -= 0.032;
      if (keys.forward) ship.translateZ(speed);
      if (keys.back) ship.translateZ(-speed * 0.6);
      if (keys.up) ship.position.y += speed * 0.7;
      if (keys.down) ship.position.y -= speed * 0.7;

      flameMat.color.setHex(keys.boost ? 0xf97316 : 0x38bdf8);
      flame.scale.set(keys.boost ? 1.5 : 1, keys.boost ? 2.4 : 1.2, keys.boost ? 1.5 : 1);

      if (gateCooldown > 0) gateCooldown--;
      else if (stations && stations.gates) {
        for (let i = 0; i < stations.gates.length; i++) {
          const gate = stations.gates[i];
          if (ship.position.distanceTo(gate.position) < (gate.userData.radius || 9) + 2) {
            gateCooldown = 150;
            const nextGate = stations.gates[(i + 1) % stations.gates.length];
            ship.position.copy(nextGate.position);
            ship.rotation.y = nextGate.rotation.y;
            ship.translateZ((nextGate.userData.radius || 9) + 8);
            suits.activateShield();
            const logEl = document.getElementById("log");
            if (logEl) { logEl.textContent += "\n🌀 Гіперстрибок! Вихід: " + nextGate.userData.name; logEl.scrollTop = logEl.scrollHeight; }
            break;
          }
        }
      }

      const mode = mouseMining ? mouseMining.getMode() : 'mining';
      const firing = mouseMining ? mouseMining.isFiring() : false;

      if (mode === 'weapon' && (firing || keys.fire)) {
        laserMat.color.setHex(0xef4444);
        const targetDrone = (mouseMining && drones) ? mouseMining.getTarget(ship.position, drones.list.filter(d => d.visible), 95) : null;
        const aim = targetDrone ? targetDrone.position.clone() : (mouseMining ? mouseMining.getAimPoint(110) : new THREE.Vector3(0, 0, 80).applyMatrix4(ship.matrixWorld));
        laserGeo.setFromPoints(new Array(ship.position.clone(), aim));
        laserMat.opacity = (Date.now() % 120 > 40) ? 1.0 : 0.25;
        if (targetDrone && ++hitTick % 15 === 0) {
          for (let d = 0; d < (r.dmgMult || 1); d++) drones.damageDrone(targetDrone, (name) => mouseMining.addKill(name));
        }
      } else {
        const rock = (mode === 'mining' && mouseMining) ? mouseMining.getTarget(ship.position, resources.list, 75) : null;
        if (rock || autoLaserTimer > 0) {
          if (autoLaserTimer > 0) autoLaserTimer--;
          laserMat.color.setHex(0xf97316);
          const target = rock || resources.getNearest(ship.position);
          laserGeo.setFromPoints(new Array(ship.position.clone(), target.position.clone()));
          laserMat.opacity = 0.95;
          if (++mineTick % 25 === 0 && mouseMining) { for (let m = 0; m < (r.mineMult || 1); m++) mouseMining.addCargo(target.userData.resourceName, target.userData.planetName); }
        } else { laserMat.opacity = 0; mineTick = 0; }
      }

      suits.update();
      const off = mouseMining ? mouseMining.getCameraOffset(13, 3.8, ship.rotation.y) : new THREE.Vector3(0, 4.2, -13); camera.position.lerp(ship.position.clone().add(off), 0.12); camera.lookAt(ship.position);
    }
  };
}