export async function initSpace() {
  const THREE = await import("https://" + "esm.sh/three@0.160.0");
  const { EffectComposer } = await import("https://" + "esm.sh/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js");
  const { RenderPass } = await import("https://" + "esm.sh/three@0.160.0/examples/jsm/postprocessing/RenderPass.js");
  const { UnrealBloomPass } = await import("https://" + "esm.sh/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020108);
  scene.fog = new THREE.FogExp2(0x040210, 0.0002);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 4500);
  camera.position.set(0, 18, 75);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  document.getElementById("space").appendChild(renderer.domElement);

  // Кінематографічний рендер із Bloom-сяйвом
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.75, 0.4, 0.85);
  composer.addPass(bloomPass);

  const makeGlowTex = (c1, c2) => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, c1); g.addColorStop(0.45, c2); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  };

  // 1. Зірки (10 000)
  const sGeo = new THREE.BufferGeometry();
  const sCount = 10000;
  const sPos = new Float32Array(sCount * 3);
  const sCol = new Float32Array(sCount * 3);
  const starPalette = [new THREE.Color(0xffffff), new THREE.Color(0x93c5fd), new THREE.Color(0xfde68a), new THREE.Color(0xe879f9), new THREE.Color(0x67e8f9)];

  for (let i = 0; i < sCount; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 3800;
    sPos[i * 3 + 1] = (Math.random() - 0.5) * 3800;
    sPos[i * 3 + 2] = (Math.random() - 0.5) * 3800;
    const col = starPalette[i % starPalette.length];
    sCol[i * 3] = col.r; sCol[i * 3 + 1] = col.g; sCol[i * 3 + 2] = col.b;
  }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  scene.add(new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 1.5, vertexColors: true, transparent: true, opacity: 0.9 })));

  // 2. Спіральна Галактика
  const galaxy = new THREE.Group();
  const gCount = 14000;
  const gGeo = new THREE.BufferGeometry();
  const gPos = new Float32Array(gCount * 3);
  const gCol = new Float32Array(gCount * 3);
  const coreColor = new THREE.Color(0xffffff);
  const armInner = new THREE.Color(0xc084fc);
  const armOuter = new THREE.Color(0x22d3ee);

  for (let i = 0; i < gCount; i++) {
    const r = Math.pow(Math.random(), 1.6) * 320;
    const branch = (i % 4) * ((Math.PI * 2) / 4);
    const spin = r * 0.018;
    const spread = (Math.random() - 0.5) * (12 + r * 0.14);
    const angle = branch + spin + (Math.random() - 0.5) * 0.35;

    gPos[i * 3] = Math.cos(angle) * r + spread;
    gPos[i * 3 + 1] = (Math.random() - 0.5) * (18 * (1 - r / 350));
    gPos[i * 3 + 2] = Math.sin(angle) * r + spread;

    const mixed = coreColor.clone();
    if (r < 55) mixed.lerp(armInner, r / 55);
    else mixed.copy(armInner).lerp(armOuter, (r - 55) / 265);
    gCol[i * 3] = mixed.r; gCol[i * 3 + 1] = mixed.g; gCol[i * 3 + 2] = mixed.b;
  }
  gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
  gGeo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
  galaxy.add(new THREE.Points(gGeo, new THREE.PointsMaterial({
    size: 2.3, map: makeGlowTex('rgba(255,255,255,1)', 'rgba(200,150,255,0.4)'),
    vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  })));
  galaxy.position.set(160, 140, -680);
  galaxy.rotation.set(0.65, 0.2, -0.35);
  scene.add(galaxy);

  // 3. Туманності
  const nebTextures = [
    makeGlowTex('rgba(168,85,247,0.18)', 'rgba(88,28,135,0.04)'),
    makeGlowTex('rgba(56,189,248,0.16)', 'rgba(30,58,138,0.04)'),
    makeGlowTex('rgba(236,72,153,0.15)', 'rgba(131,24,67,0.04)')
  ];
  for (let i = 0; i < 36; i++) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: nebTextures[i % 3], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    const scale = 380 + Math.random() * 480;
    sprite.scale.set(scale, scale, 1);
    const sideX = i < 18 ? 0 : 1400;
    sprite.position.set(sideX + (Math.random() - 0.5) * 1100, (Math.random() - 0.5) * 650, -350 - Math.random() * 650);
    scene.add(sprite);
  }

  // 4. Світло та Дві Зірки
  scene.add(new THREE.AmbientLight(0x2e1065, 2.2));
  const sun1Light = new THREE.PointLight(0xffd166, 85000, 1400); sun1Light.position.set(-180, 50, -160); scene.add(sun1Light);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(26, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffe885 }));
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(36, 32, 32), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.28 })));
  sun.position.set(-180, 50, -160); scene.add(sun);

  const sun2Light = new THREE.PointLight(0x38bdf8, 95000, 1400); sun2Light.position.set(1220, 60, -160); scene.add(sun2Light);
  const sun2 = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 32), new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));
  sun2.add(new THREE.Mesh(new THREE.SphereGeometry(42, 32, 32), new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.3 })));
  sun2.position.set(1220, 60, -160); scene.add(sun2);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  const startLoop = (onTick) => {
    function animate() {
      requestAnimationFrame(animate);
      sun.rotation.y += 0.001; sun2.rotation.y -= 0.0012; galaxy.rotation.y += 0.0004;
      const onSurface = onTick();
      if (!onSurface) composer.render();
    }
    animate();
  };

  return { THREE, scene, camera, renderer, startLoop };
}