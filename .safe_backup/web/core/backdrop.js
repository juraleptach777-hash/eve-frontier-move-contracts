export function initCosmicBackdrop({ THREE, scene }) {
  // Генератор HD-панорами туманностей та зоряних скупчень (без CORS-помилок)
  const makeNebulaTexture = (c1, c2, c3) => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");

    // Глибокий космічний фон
    const bg = ctx.createLinearGradient(0, 0, 2048, 1024);
    bg.addColorStop(0, "#020617");
    bg.addColorStop(0.5, "#090d1f");
    bg.addColorStop(1, "#020617");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 2048, 1024);

    // Хмари галактичних туманностей
    const clouds = [c1, c2, c3];
    for (let i = 0; i < 45; i++) {
      const x = Math.random() * 2048;
      const y = 180 + Math.random() * 660;
      const r = 140 + Math.random() * 320;
      const col = clouds[i % clouds.length];
      const grad = ctx.createRadialGradient(x, y, 10, x, y, r);
      grad.addColorStop(0, col + "44");
      grad.addColorStop(0.5, col + "18");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Смуга Чумацького Шляху
    ctx.save();
    ctx.translate(1024, 512);
    ctx.rotate(-0.28);
    const band = ctx.createLinearGradient(0, -140, 0, 140);
    band.addColorStop(0, "rgba(56, 189, 248, 0)");
    band.addColorStop(0.5, "rgba(147, 197, 253, 0.14)");
    band.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = band;
    ctx.fillRect(-1400, -140, 2800, 280);
    ctx.restore();

    // 4500 яскравих зірок різного спектру
    const starColors = ["#ffffff", "#bae6fd", "#fef08a", "#fed7aa", "#e9d5ff"];
    for (let i = 0; i < 4500; i++) {
      const sx = Math.random() * 2048;
      const sy = Math.random() * 1024;
      const size = Math.random() > 0.92 ? 2.2 : 1.0;
      ctx.fillStyle = starColors[i % starColors.length];
      ctx.globalAlpha = 0.35 + Math.random() * 0.65;
      ctx.beginPath();
      ctx.arc(sx, sy, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  };

  const skyMat = new THREE.MeshBasicMaterial({
    map: makeNebulaTexture("#06b6d4", "#7e22ce", "#2563eb"),
    side: THREE.BackSide,
    depthWrite: false
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(95000, 32, 24), skyMat);
  scene.add(skyDome);

  // Сонця в центрі кожної зі 100 систем
  const stars = [];
  const addSystemStars = () => {
    const galaxy = window.GALAXY_DATA;
    if (!galaxy || !galaxy.systems) {
      setTimeout(addSystemStars, 150);
      return;
    }
    if (stars.length > 0) return;

    const starPalette = [0xfef08a, 0x38bdf8, 0xf97316, 0xf43f5e, 0xa855f7, 0x34d399];
    const starGeo = new THREE.SphereGeometry(65, 24, 24);
    const haloGeo = new THREE.SphereGeometry(115, 24, 24);

    for (const sys of galaxy.systems) {
      const col = starPalette[sys.id % starPalette.length];
      const sunGroup = new THREE.Group();
      const core = new THREE.Mesh(starGeo, new THREE.MeshBasicMaterial({ color: col }));
      const halo = new THREE.Mesh(haloGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.22 }));
      sunGroup.add(core, halo);
      sunGroup.position.set(sys.coords.x, 40, sys.coords.z);
      scene.add(sunGroup);
      stars.push(sunGroup);
    }
  };
  addSystemStars();

  // Зміна туманності під колір сектора при стрибку в іншу систему
  window.setSystemNebula = (sysId) => {
    const palettes = [
      ["#06b6d4", "#7e22ce", "#2563eb"], // Синьо-фіолетова
      ["#f59e0b", "#b91c1c", "#7c2d12"], // Вогняно-бурштинова
      ["#10b981", "#0284c7", "#065f46"], // Смарагдово-бірюзова
      ["#ec4899", "#6366f1", "#312e81"]  // Пурпурово-індиго
    ];
    const p = palettes[sysId % palettes.length];
    skyMat.map = makeNebulaTexture(p[0], p[1], p[2]);
    skyMat.needsUpdate = true;
  };

  return {
    update(shipPos) {
      if (shipPos) {
        skyDome.position.copy(shipPos);
        for (const st of stars) {
          const dx = st.position.x - shipPos.x;
          const dz = st.position.z - shipPos.z;
          st.visible = (dx * dx + dz * dz) < 6400000000;
        }
      }
    }
  };
}