export function initPlanets({ THREE, scene }) {
  // 1. Сонячна планета #2 з кільцем
  const pSolar = new THREE.Group();
  const surfS = new THREE.Mesh(
    new THREE.IcosahedronGeometry(40, 5),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7, flatShading: true })
  );
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(52, 82, 96),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
  );
  ring.rotation.set(Math.PI / 2.25, -0.18, 0);
  pSolar.add(surfS, ring);
  pSolar.position.set(-15, -12, -25);
  scene.add(pSolar);

  // 2. Крижаний синій гігант
  const pIce = new THREE.Mesh(
    new THREE.IcosahedronGeometry(22, 4),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45, flatShading: true })
  );
  pIce.position.set(115, 28, -95);
  scene.add(pIce);

  // 3. Фіолетовий газовий гігант
  const pGas = new THREE.Mesh(
    new THREE.IcosahedronGeometry(30, 4),
    new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.55, flatShading: true })
  );
  pGas.position.set(-125, -38, -210);
  scene.add(pGas);

  return {
    update() {
      surfS.rotation.y += 0.0007;
      ring.rotation.z += 0.0004;
      pIce.rotation.y += 0.0012;
      pGas.rotation.y += 0.0009;
    }
  };
}
