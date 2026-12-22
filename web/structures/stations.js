export function initStations({ THREE, scene }) {
  // 1. Орбітальна фортеця (Frontier Fortress)
  const station = new THREE.Group();
  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.5, 14, 8),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, flatShading: true })
  );
  const hab = new THREE.Mesh(
    new THREE.TorusGeometry(4.8, 0.5, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7 })
  );
  hab.rotation.x = Math.PI / 2;
  station.add(tower, hab);
  station.position.set(18, 16, 48);
  scene.add(station);

  // 2. Охоронні турелі навколо фортеці (4 шт.)
  const turrets = new Array();
  const turretOffsets = [[-8, 3, 0], [8, 3, 0], [0, -5, 7], [0, -5, -7]];
  for (const [ox, oy, oz] of turretOffsets) {
    const tGroup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.4), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 }));
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x9f1239, emissiveIntensity: 0.6 }));
    barrel.rotation.x = Math.PI / 2;
    barrel.position.z = 1.1;
    tGroup.add(base, barrel);
    tGroup.position.set(18 + ox, 16 + oy, 48 + oz);
    scene.add(tGroup);
    turrets.push(tGroup);
  }

  // 3. Трирівнева мережа брам: Системна (1), Орбітальна (2), Планетарна (3)
  const createGate = (name, radius, pos, rotY, ringColor, portalColor) => {
    const gate = new THREE.Group();
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius, radius * 0.09, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.2, flatShading: true })
    );
    const innerEnergy = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.86, radius * 0.03, 8, 32),
      new THREE.MeshBasicMaterial({ color: ringColor })
    );
    const portalField = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.84, 32),
      new THREE.MeshBasicMaterial({ color: portalColor, transparent: true, opacity: 0.3, side: THREE.DoubleSide })
   
 );
    gate.add(outerRing, innerEnergy, portalField);
    gate.position.set(...pos);
    gate.rotation.y = rotY;
    gate.userData = { name, radius, innerEnergy };
    scene.add(gate);
    return gate;
  };

  const gates = [
    createGate("1. Системна брама (Міжзоряний сектор)", 14, [-42, 24, 28], 0.5, 0xa855f7, 0x7e22ce),
    createGate("2. Орбітальна брама (Фортеця <-> Орбіта)", 9, [-18, 14, 44], 0.2, 0x38bdf8, 0x0284c7),
     createGate("Планетарна брама: Сонячна планета #2", 7, [-14, 29, -22], 0.0, 0x10b981, 0x059669),
    createGate("3. Планетарна брама (Поверхня планети #2)", 5.5, [-14, 29, -22], 0.0, 0x10b981, 0x059669)
  ];

  return {
    station,
    gates,
    update(shipPos) {
      hab.rotation.z += 0.008;
      for (const g of gates) g.userData.innerEnergy.rotation.z -= 0.025;
      if (shipPos) {
        for (const t of turrets) t.lookAt(shipPos);
      }
    }
  };
}

