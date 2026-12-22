export function initSurface({ THREE, camera }, keys, mouseMining) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1c1208);
  scene.fog = new THREE.FogExp2(0x1c1208, 0.012);
  scene.add(new THREE.AmbientLight(0xfde68a, 1.5));
  const sun = new THREE.DirectionalLight(0xffb703, 3.2); sun.position.set(40, 80, 30); scene.add(sun);

  const groundGeo = new THREE.PlaneGeometry(260, 260, 48, 48);
  const posAttr = groundGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i), y = posAttr.getY(i);
    posAttr.setZ(i, Math.hypot(x, y) < 18 ? 0 : (Math.sin(x * 0.12) * Math.cos(y * 0.12) * 3.5 + Math.random() * 0.8));
  }
  groundGeo.computeVertexNormals();
  const groundMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85, flatShading: true });
  const ground = new THREE.Mesh(groundGeo, groundMat); ground.rotation.x = -Math.PI / 2; scene.add(ground);

  const gate = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.4, 8, 28), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9 }));
  const portal = new THREE.Mesh(new THREE.CircleGeometry(3.8, 28), new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
  gate.add(ring, portal); gate.position.set(0, 4.2, -14); scene.add(gate);

  const crystals = new Array();
  const crysMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.6, flatShading: true });
  for (let i = 0; i < 14; i++) {
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(1.1 + Math.random(), 0), crysMat);
    const a = (i / 14) * Math.PI * 2, d = 22 + Math.random() * 45;
    c.position.set(Math.cos(a) * d, 1.2, Math.sin(a) * d); scene.add(c); crystals.push(c);
  }

  const explorer = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.0, 4, 8), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })); body.position.y = 1.05;
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 12), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.9, roughness: 0.1 })); helmet.position.set(0, 1.75, 0.12);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.8, 0.35), new THREE.MeshStandardMaterial({ color: 0xd97706 })); pack.position.set(0, 1.2, -0.4);
  explorer.add(body, helmet, pack); scene.add(explorer);

  const beamMat = new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0 });
  const beamGeo = new THREE.BufferGeometry().setFromPoints(new Array(new THREE.Vector3(), new THREE.Vector3())); scene.add(new THREE.Line(beamGeo, beamMat));

  let vy = 0, mineTick = 0, planetName = "Планета";

  return {
    scene,
    setPlanetTheme(col, name) {
      groundMat.color.setHex(col); crysMat.color.setHex(col); crysMat.emissive.setHex(col);
      if (name) planetName = name;
      explorer.position.set(0, 0, 2); explorer.rotation.y = 0;
    },
    update(onExit) {
      portal.rotation.z += 0.02;
      for (const c of crystals) c.rotation.y += 0.015;
      const speed = keys.boost ? 0.35 : 0.18;
      if (keys.left) explorer.rotation.y += 0.045;
      if (keys.right) explorer.rotation.y -= 0.045;
      if (keys.forward) explorer.translateZ(speed);
      if (keys.back) explorer.translateZ(-speed * 0.6);
      if (keys.fire && explorer.position.y <= 0.01) vy = 0.28;
      explorer.position.y += vy;
      if (explorer.position.y > 0) vy -= 0.015; else { explorer.position.y = 0; vy = 0; }

      const mode = mouseMining ? mouseMining.getMode() : 'mining';
      const firing = mouseMining ? mouseMining.isFiring() : false;
      const hand = new THREE.Vector3(explorer.position.x, explorer.position.y + 1.3, explorer.position.z);

      if (mode === 'weapon' && firing) {
        beamMat.color.setHex(0xef4444);
        beamGeo.setFromPoints(new Array(hand, mouseMining.getAimPoint(45)));
        beamMat.opacity = (Date.now() % 120 > 40) ? 1.0 : 0.25;
      } else if (mode === 'mining' && mouseMining) {
        const hit = mouseMining.getTarget(explorer.position, crystals, 28);
        if (hit) {
          beamMat.color.setHex(0x10b981);
          beamGeo.setFromPoints(new Array(hand, hit.position.clone()));
          beamMat.opacity = 0.95;
          if (++mineTick % 25 === 0) mouseMining.addCargo("Поверхневий кристал", planetName);
        } else { beamMat.opacity = 0; mineTick = 0; }
      } else { beamMat.opacity = 0; mineTick = 0; }

      if (explorer.position.distanceTo(gate.position) < 4.5 && onExit) onExit();
      const off = mouseMining ? mouseMining.getCameraOffset(7.5, 2.5, explorer.rotation.y) : new THREE.Vector3(0, 3.6, -7.5); camera.position.lerp(explorer.position.clone().add(off), 0.12); camera.lookAt(explorer.position.x, explorer.position.y + 1.5, explorer.position.z);
    }
  };
}