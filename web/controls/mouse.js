export function initMouseMining({ THREE, camera }) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let isMouseDown = false, mode = 'mining', cargoCount = 0;

  const updatePointer = (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  window.addEventListener('wheel', () => {
    mode = mode === 'mining' ? 'weapon' : 'mining';
    const st = document.getElementById("status");
    if (st) st.textContent = `${mode === 'mining' ? "⛏️ БУР" : "🔫 ЗБРОЯ"} | Коліщатко — змінити | ЛКМ — дія | Трюм: ${cargoCount} од.`;
  });

  window.addEventListener('pointerdown', (e) => {
    if (e.button === 0 && e.target.tagName === 'CANVAS') { isMouseDown = true; updatePointer(e); }
  });
  window.addEventListener('pointermove', updatePointer);
  window.addEventListener('pointerup', () => { isMouseDown = false; });

  return {
    getMode: () => mode,
    isFiring: () => isMouseDown,
    getAimPoint(dist = 90) {
      raycaster.setFromCamera(mouse, camera);
      const pt = new THREE.Vector3();
      raycaster.ray.at(dist, pt);
      return pt;
    },
    getTarget(originPos, list, maxRange = 75) {
      if (!isMouseDown || !list || !list.length) return null;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(list, false);
      return (hits.length > 0 && hits[0].object.position.distanceTo(originPos) <= maxRange) ? hits[0].object : null;
    },
    addCargo(res, planet) {
      cargoCount++;
      const st = document.getElementById("status");
      if (st) st.textContent = `⛏️ Трюм: ${cargoCount} од. | ${res} (${planet})`;
    }
  };
}