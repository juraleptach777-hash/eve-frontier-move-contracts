export function initSuits({ THREE }) {
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 18, 18),
    new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0 })
  );

  let shieldTimer = 0;

  return {
    mesh: shieldMesh,
    equipSuit(name) {
      shieldMesh.material.color.setHex(0x38bdf8);
      shieldTimer = 180;
    },
    activateShield() {
      shieldMesh.material.color.setHex(0x10b981);
      shieldTimer = 180;
    },
    update() {
      if (shieldTimer > 0) {
        shieldTimer--;
        shieldMesh.material.opacity = 0.42;
        shieldMesh.rotation.y += 0.035;
      } else {
        shieldMesh.material.opacity = 0;
      }
    }
  };
}
