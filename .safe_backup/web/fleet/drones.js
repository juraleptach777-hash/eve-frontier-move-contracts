export function initDrones({ THREE, scene }) {
  const drones = new Array();

  for (let i = 0; i < 8; i++) {
    const isTank = i % 2 === 1; // Кожен другий — важкий броньований танк
    const scale = isTank ? 1.55 : 0.9;
    const maxHp = isTank ? 8 : 2;
    const speed = isTank ? 0.0022 : 0.0085;

    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: isTank ? 0x311042 : 0x1e293b,
      metalness: 0.8, roughness: 0.25, flatShading: true
    });
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.3 * scale, 0), bodyMat);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.4 * scale, 0.16 * scale, 0.65 * scale), bodyMat);
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.42 * scale, 8, 8),
      new THREE.MeshBasicMaterial({ color: isTank ? 0xd946ef : 0xf97316 })
    );
    eye.position.z = 1.0 * scale;
    const hitBox = new THREE.Mesh(new THREE.SphereGeometry(3.8 * scale, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
    g.add(core, wing, eye, hitBox);

    const angle = (i / 8) * Math.PI * 2;
    g.position.set(Math.cos(angle) * 38, 12 + (i % 3) * 6, 30 + Math.sin(angle) * 38);
    g.userData = {
      name: isTank ? "Важкий Дрон-Танк" : "Швидкий Дрон-Розвідник",
      hp: maxHp, maxHp, angle, speed, radius: 30 + (i % 3) * 10, centerZ: 30, isTank
    };
    scene.add(g);
    drones.push(g);
  }

  return {
    list: drones,
    damageDrone(drone, onDestroy) {
      drone.userData.hp--;
      const baseScale = 1;
      drone.scale.setScalar(0.85);
      setTimeout(() => { if (drone.parent) drone.scale.setScalar(baseScale); }, 90);
      if (drone.userData.hp <= 0) {
        if (onDestroy) onDestroy(drone.userData.name);
        drone.visible = false;
        drone.userData.hp = drone.userData.maxHp;
        setTimeout(() => {
          drone.position.set((Math.random() - 0.5) * 90, 10 + Math.random() * 20, 10 + Math.random() * 60);
          drone.visible = true;
        }, 3500);
      }
    },
    update(shipPos) {
      for (const d of drones) {
        if (!d.visible) continue;
        d.userData.angle += d.userData.speed;
        d.position.x = Math.cos(d.userData.angle) * d.userData.radius;
        d.position.z = d.userData.centerZ + Math.sin(d.userData.angle) * d.userData.radius;
        if (shipPos) d.lookAt(shipPos);
      }
    }
  };
}