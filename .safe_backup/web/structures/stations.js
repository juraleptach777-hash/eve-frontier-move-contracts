export function initStations({ THREE, scene }) {
  const station = new THREE.Group();

  const towerMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.3, flatShading: true });
  const habMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, emissive: 0x06b6d4, emissiveIntensity: 0.25 });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 14, 8), towerMat);
  const hab = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.5, 8, 24), habMat);
  const energyCore = new THREE.Mesh(new THREE.OctahedronGeometry(1.6, 0), coreMat);

  hab.rotation.x = Math.PI / 2;
  station.add(tower, hab, energyCore);
  station.position.set(18, 16, 48);
  scene.add(station);

  const turrets = [];
  for (const [ox, oy, oz] of [[-8, 3, 0], [8, 3, 0], [0, -5, 7], [0, -5, -7]]) {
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

  const sharedOuterGeo = new THREE.TorusGeometry(1, 0.09, 10, 32);
  const sharedInnerGeo = new THREE.TorusGeometry(0.86, 0.035, 8, 32);
  const sharedPortalGeo = new THREE.CircleGeometry(0.84, 32);

  const createGate = (name, gateType, radius, pos, rotY, ringColor, portalColor, targetPos = null, targetSystemId = null, planetName = "") => {
    const gate = new THREE.Group();
    const outerRing = new THREE.Mesh(
      sharedOuterGeo,
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.2, flatShading: true })
    );
    const innerEnergy = new THREE.Mesh(
      sharedInnerGeo,
      new THREE.MeshBasicMaterial({ color: ringColor })
    );
    const portalField = new THREE.Mesh(
      sharedPortalGeo,
      new THREE.MeshBasicMaterial({ color: portalColor, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    gate.scale.setScalar(radius);
    gate.add(outerRing, innerEnergy, portalField);
    gate.position.set(...pos);
    gate.rotation.y = rotY;
    gate.userData = { name, gateType, radius, innerEnergy, targetPos, targetSystemId, planetName };
    scene.add(gate);
    return gate;
  };

  const gates = [];

  const buildAllGates = () => {
    const galaxy = window.GALAXY_DATA;
    if (!galaxy || !galaxy.systems) {
      setTimeout(buildAllGates, 100);
      return;
    }
    if (gates.length > 0) return;

    for (const sys of galaxy.systems) {
      const nextSys = galaxy.getSystem(sys.id < galaxy.totalSystems ? sys.id + 1 : 1);
      const starGatePos = [sys.coords.x - 140, 28, sys.coords.z + 140];
      const starDestPos = [nextSys.coords.x, 30, nextSys.coords.z];

      gates.push(createGate(
        `Велика зоряна брама: ${sys.name} -> ${nextSys.name} (#${nextSys.id})`,
        "LARGE_STAR_GATE",
        22,
        starGatePos,
        0.5,
        0xa855f7,
        0x7e22ce,
        starDestPos,
        nextSys.id
      ));

      for (let i = 0; i < sys.planets.length; i++) {
        const pl = sys.planets[i];
        const nextPl = sys.planets[(i + 1) % sys.planets.length];

        const orbitGatePos = [pl.position.x + 65, pl.position.y + 12, pl.position.z + 65];
        const orbitDestPos = [nextPl.position.x + 95, nextPl.position.y + 15, nextPl.position.z + 95];

        gates.push(createGate(
          `Середня орбітальна брама: ${pl.name} -> ${nextPl.name}`,
          "MEDIUM_ORBIT_GATE",
          11,
          orbitGatePos,
          i * 0.4,
          0x38bdf8,
          0x0284c7,
          orbitDestPos,
          sys.id,
          pl.name
        ));

        // Мала брама знаходиться лише на поверхні планети
      }
    }
  };

  buildAllGates();

  function setStationRace(race) {
    if (!race) return;
    towerMat.color.setHex(race.bodyCol);
    habMat.emissive.setHex(race.headCol);
    coreMat.color.setHex(race.packCol);
    hab.scale.set(race.sx, race.sx, race.sy);
  }

  return {
    station,
    gates,
    setStationRace,
    update(shipPos) {
      for (const g of gates) {
        if (shipPos) {
          const dx = g.position.x - shipPos.x;
          const dz = g.position.z - shipPos.z;
          const near = (dx * dx + dz * dz) < 6400000000;
          g.visible = near;
          if (!near) continue;
        }
        g.userData.innerEnergy.rotation.z -= 0.025;
      }
      hab.rotation.z += 0.008;
      energyCore.rotation.y -= 0.015;
      if (shipPos) {
        for (const t of turrets) t.lookAt(shipPos);
      }
    }
  };
}