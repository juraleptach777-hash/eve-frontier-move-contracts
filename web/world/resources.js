export function initResources({ THREE, scene }) {
  const asteroids = new Array();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0e7490,
    emissiveIntensity: 0.55,
    flatShading: true
  });

  for (let i = 0; i < 18; i++) {
    const size = 0.9 + Math.random() * 1.4;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 0), mat);
    rock.position.set(
      (Math.random() - 0.5) * 70,
      (Math.random() - 0.5) * 24 + 8,
      20 + Math.random() * 45
    );
    rock.userData.rotSpeed = 0.005 + Math.random() * 0.015;
    scene.add(rock);
    asteroids.push(rock);
  }

  return {
    list: asteroids,
    getNearest(pos) {
      let nearest = asteroids[0], minDist = Infinity;
      for (const a of asteroids) {
        const d = pos.distanceTo(a.position);
        if (d < minDist) { minDist = d; nearest = a; }
      }
      return nearest;
    },
    update() {
      for (const a of asteroids) {
        a.rotation.x += a.userData.rotSpeed;
        a.rotation.y += a.userData.rotSpeed;
      }
    }
  };
}
