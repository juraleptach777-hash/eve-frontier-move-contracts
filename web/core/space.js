export async function initSpace() {
  const THREE = await import("https://" + "esm.sh/three@0.160.0");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 3000);
  camera.position.set(0, 18, 75);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  document.getElementById("space").appendChild(renderer.domElement);

  // Зірки (6000)
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(18000);
  for (let i = 0; i < 18000; i++) sPos[i] = (Math.random() - 0.5) * 2000;
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  scene.add(new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.8 })));

  // Світло та Сонце
  scene.add(new THREE.AmbientLight(0x1e293b, 2.2));
  const sunLight = new THREE.PointLight(0xffd166, 65000, 1800);
  sunLight.position.set(-180, 50, -160);
  scene.add(sunLight);

  const sun = new THREE.Mesh(new THREE.SphereGeometry(24, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(32, 32, 32), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.28 })));
  sun.position.set(-180, 50, -160);
  scene.add(sun);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

 const startLoop = (onTick) => {
    function animate() {
      requestAnimationFrame(animate);
      sun.rotation.y += 0.001;
      const onSurface = onTick();
      if (!onSurface) renderer.render(scene, camera);
    }
    animate();
  };

  return { THREE, scene, camera, renderer, startLoop };
}
