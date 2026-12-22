export function initResources({ THREE, scene }, planets) {
  const asteroids = new Array();

  for (const p of planets.list) {
    const mat = new THREE.MeshStandardMaterial({
      color: p.userData.resourceColor,
      emissive: p.userData.resourceColor,
      emissiveIntensity: 0.45,
      flatShading: true
    });

    for (let i = 0; i < 4; i++) {
      const size = 0.9 + Math.random() * 1.1;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 0), mat);
      const angle = (i / 4) * Math.PI * 2;
      const dist = 42 + Math.random() * 14;
      rock.position.set(
        p.position.x + Math.cos(angle) * dist,
        p.position.y + (Math.random() - 0.5) * 14,
        p.position.z + Math.sin(angle) * dist
      );
      rock.userData = {
        rotSpeed: 0.008 + Math.random() * 0.012,
        planetName: p.userData.name,
        resourceName: p.userData.resourceName
      };
      scene.add(rock);
      asteroids.push(rock);
    }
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
