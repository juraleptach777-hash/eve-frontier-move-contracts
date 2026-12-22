export function initMouseMining({ THREE, camera }) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let isMouseDown = false, isRightDown = false, mode = 'mining', cargoCount = 0;
  let camYaw = 0, camPitch = 0.25, zoomFactor = 1.0, lastX = 0, lastY = 0;

  const updatePointer = (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  const setMode = (newMode) => {
    mode = newMode;
    const st = document.getElementById("status");
    if (st) st.textContent = `${mode === 'mining' ? "⛏️ [1] БУР" : "🔫 [2] ЗБРОЯ"} | ПКМ — огляд 360° | Ролик — зум | ЛКМ — дія | Трюм: ${cargoCount} од.`;
  };

  window.addEventListener('contextmenu', (e) => {
    if (e.target.tagName === 'CANVAS') e.preventDefault();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Digit1' || e.code === 'Numpad1') setMode('mining');
    if (e.code === 'Digit2' || e.code === 'Numpad2') setMode('weapon');
  });

  window.addEventListener('wheel', (e) => {
    if (e.target.tagName === 'CANVAS') {
      zoomFactor = Math.max(0.4, Math.min(3.5, zoomFactor + Math.sign(e.deltaY) * 0.15));
    }
  });

  window.addEventListener('pointerdown', (e) => {
    if (e.target.tagName !== 'CANVAS') return;
    if (e.button === 0) { isMouseDown = true; updatePointer(e); }
    if (e.button === 2) { isRightDown = true; lastX = e.clientX; lastY = e.clientY; }
  });

  window.addEventListener('pointermove', (e) => {
    updatePointer(e);
    if (isRightDown) {
      camYaw -= (e.clientX - lastX) * 0.007;
      camPitch = Math.max(-0.4, Math.min(1.2, camPitch + (e.clientY - lastY) * 0.006));
      lastX = e.clientX; lastY = e.clientY;
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (e.button === 0) isMouseDown = false;
    if (e.button === 2) isRightDown = false;
  });

  return {
    getMode: () => mode,
    isFiring: () => isMouseDown,
    getCameraOffset(baseDist = 13, baseHeight = 4.2, targetRotY = 0) {
      const dist = baseDist * zoomFactor;
      const height = baseHeight * zoomFactor;
      const totalAngle = targetRotY + camYaw;
      return new THREE.Vector3(
        -Math.sin(totalAngle) * dist * Math.cos(camPitch),
        height + Math.sin(camPitch) * dist,
        -Math.cos(totalAngle) * dist * Math.cos(camPitch)
      );
    },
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