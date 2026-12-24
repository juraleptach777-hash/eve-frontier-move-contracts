export function initMouseMining({ THREE, camera }) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let isMouseDown = false, isRightDown = false, mode = 'mining';
  let cargoCount = 0, foodCount = 0, killsCount = 0;
  let camYaw = 0, camPitch = 0.25, zoomFactor = 1.0, lastX = 0, lastY = 0;

  const updatePointer = (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  const renderHud = (extra = "") => {
    const st = document.getElementById("status");
    if (!st) return;
    const m = mode === 'mining' ? "⛏️ [1] БУР" : "🔫 [2] ЗБРОЯ";
    st.textContent = `${m} | Трюм: ${cargoCount} | 🍏 Їжа: ${foodCount} | 💀 Знищено: ${killsCount} ${extra}`;
  };

  window.addEventListener('contextmenu', (e) => { if (e.target.tagName === 'CANVAS') e.preventDefault(); });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Digit1' || e.code === 'Numpad1') { mode = 'mining'; renderHud(); }
    if (e.code === 'Digit2' || e.code === 'Numpad2') { mode = 'weapon'; renderHud(); }
  });
  window.addEventListener('wheel', (e) => {
    if (e.target.tagName === 'CANVAS') zoomFactor = Math.max(0.4, Math.min(3.5, zoomFactor + Math.sign(e.deltaY) * 0.15));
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
      const dist = baseDist * zoomFactor, height = baseHeight * zoomFactor, a = targetRotY + camYaw;
      return new THREE.Vector3(-Math.sin(a) * dist * Math.cos(camPitch), height + Math.sin(camPitch) * dist, -Math.cos(a) * dist * Math.cos(camPitch));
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
      const hits = raycaster.intersectObjects(list, true);
      if (hits.length === 0) return null;
      let obj = hits[0].object;
      while (obj.parent && !list.includes(obj)) obj = obj.parent;
      return (list.includes(obj) && obj.position.distanceTo(originPos) <= maxRange) ? obj : null;
    },
    addCargo(res, planet) { cargoCount++; renderHud(`| +${res} (${planet})`); },
    addFood() { foodCount++; renderHud("| +1 Біо-їжа (Енергія відновлена!)"); },
    addKill(name) { killsCount++; cargoCount += 2; renderHud(`| Знищено: ${name} (+2 трофеї)`); }
  };
}