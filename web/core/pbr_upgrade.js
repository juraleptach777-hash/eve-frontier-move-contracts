export function initPBRGraphics() {
  const hook = setInterval(() => {
    const core = window._threeCore || window.core;
    const THREE = window.THREE;
    if (!core?.renderer || !core?.scene || !THREE) return;
    clearInterval(hook);

    const r = core.renderer;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    if (THREE.SRGBColorSpace) r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(r);
    const envScene = new THREE.Scene();
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(50, 32, 16),
      new THREE.MeshBasicMaterial({ color: 0x0b162c, side: THREE.BackSide })
    );
    const sunL = new THREE.PointLight(0xfff3d6, 120, 100);
    sunL.position.set(25, 20, 25);
    const nebL = new THREE.PointLight(0x38bdf8, 80, 100);
    nebL.position.set(-25, -15, -20);
    envScene.add(sky, sunL, nebL);
    core.scene.environment = pmrem.fromScene(envScene, 0.04).texture;

    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const cx = cv.getContext("2d");
    cx.fillStyle = "#808080"; cx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      const v = 110 + Math.floor(Math.random() * 45);
      cx.fillStyle = `rgb(${v},${v},${v})`;
      cx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
    }
    cx.strokeStyle = "#555555"; cx.lineWidth = 1;
    for (let g = 0; g < 256; g += 32) {
      cx.strokeRect(g, 0, 32, 256);
      cx.strokeRect(0, g, 256, 32);
    }
    const detailTex = new THREE.CanvasTexture(cv);
    detailTex.wrapS = detailTex.wrapT = THREE.RepeatWrapping;
    detailTex.repeat.set(4, 4);

    setInterval(() => {
      core.scene.traverse(obj => {
        if (!obj.isMesh || !obj.material || obj.material.userData?.pbrDone) return;
        const mat = obj.material;
        if (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial) {
          mat.userData = { ...mat.userData, pbrDone: true };
          mat.envMapIntensity = 1.35;
          if (!mat.bumpMap && obj.geometry?.type !== "SphereGeometry") {
            mat.bumpMap = detailTex;
            mat.bumpScale = 0.035;
            mat.metalness = Math.max(mat.metalness ?? 0.3, 0.65);
            mat.roughness = Math.min(mat.roughness ?? 0.6, 0.35);
          }
          mat.needsUpdate = true;
        }
      });
    }, 1500);
  }, 400);
}