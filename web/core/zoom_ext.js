export function initExtendedZoom() {
  let zoomMult = 1.0;
  window.addEventListener("wheel", (e) => {
    if (e.target?.closest("#cargoModal, #craftModal, #marketModal, #questModal, #log")) return;
    zoomMult = Math.max(0.6, Math.min(12.0, zoomMult + (e.deltaY > 0 ? 0.55 : -0.55)));
    if (window.shipCtrl) {
      if (typeof window.shipCtrl.camDist === "number") window.shipCtrl.camDist = 28 * zoomMult;
      if (typeof window.shipCtrl.zoom === "number") window.shipCtrl.zoom = zoomMult;
    }
  }, { passive: true, capture: true });

  const hookRender = setInterval(() => {
    const core = window._threeCore;
    if (!core?.renderer || !core?.scene || !core?.camera) return;
    clearInterval(hookRender);

    const origRender = core.renderer.render.bind(core.renderer);
    core.renderer.render = (sc, cam) => {
      const ship = window.shipCtrl?.mesh;
      if (!window.IS_ON_SURFACE && !window.IS_ON_STATION && ship && zoomMult > 1.05 && cam === core.camera) {
        const dir = cam.position.clone().sub(ship.position);
        if (dir.lengthSq() > 0.01) {
          dir.normalize().multiplyScalar(28 * zoomMult);
          cam.position.copy(ship.position).add(dir);
          cam.lookAt(ship.position);
        }
      }
      return origRender(sc, cam);
    };
  }, 200);
}