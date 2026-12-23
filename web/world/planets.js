export function initPlanets({ THREE, scene }) {
  const planets = new Array();

  // Генератор живих процедурних текстур для кожного типу планети
  const makePlanetTexture = (style) => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');

    if (style === 'earth') {
      ctx.fillStyle = '#0369a1'; ctx.fillRect(0, 0, 512, 256); // Океан
      for (let i = 0; i < 38; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#eab308' : '#15803d'; // Материки та пустелі
        ctx.beginPath();
        ctx.ellipse(Math.random() * 512, 30 + Math.random() * 196, 18 + Math.random() * 45, 10 + Math.random() * 25, Math.random() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; // Хмари та полюси
      ctx.fillRect(0, 0, 512, 18); ctx.fillRect(0, 238, 512, 18);
      for (let i = 0; i < 25; i++) {
        ctx.beginPath(); ctx.ellipse(Math.random() * 512, Math.random() * 256, 35, 5, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else if (style === 'gas') {
      const bands = ['#78350f', '#d97706', '#fde68a', '#b45309', '#fef3c7', '#92400e', '#f59e0b'];
      for (let y = 0; y < 256; y += 8) {
        ctx.fillStyle = bands[(y / 8) % bands.length];
        ctx.fillRect(0, y, 512, 9);
      }
      ctx.fillStyle = 'rgba(220, 38, 38, 0.55)'; // Велика штормова пляма
      ctx.beginPath(); ctx.ellipse(320, 155, 34, 18, 0, 0, Math.PI * 2); ctx.fill();
    } else if (style === 'solar') {
      ctx.fillStyle = '#7c2d12'; ctx.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 65; i++) {
        ctx.strokeStyle = i % 2 === 0 ? '#f97316' : '#facc15';
        ctx.lineWidth = 2 + Math.random() * 4;
        ctx.beginPath();
        const x = Math.random() * 512, y = Math.random() * 256;
        ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 90, y + (Math.random() - 0.5) * 60);
        ctx.stroke();
      }
    } else if (style === 'ice') {
      ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 45; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#e0f2fe' : '#38bdf8';
        ctx.beginPath();
        ctx.ellipse(Math.random() * 512, Math.random() * 256, 25 + Math.random() * 40, 12 + Math.random() * 20, Math.random(), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#365314'; ctx.fillRect(0, 0, 512, 256); // Кислотна
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#84cc16' : '#bef264';
        ctx.beginPath();
        ctx.ellipse(Math.random() * 512, Math.random() * 256, 30, 10, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  };

  const textures = {
    earth: makePlanetTexture('earth'),
    gas: makePlanetTexture('gas'),
    solar: makePlanetTexture('solar'),
    ice: makePlanetTexture('ice'),
    acid: makePlanetTexture('acid')
  };

  const addPlanet = (name, planetClass, suitReq, resourceName, resourceColor, radius, texKey, atmoColor, pos, hasRing = false, ringColor = 0xfde68a) => {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 48, 32),
      new THREE.MeshStandardMaterial({ map: textures[texKey], bumpMap: textures[texKey], bumpScale: 0.85, roughness: 0.65, metalness: 0.12 })
    );
    group.add(mesh);

    // Атмосферний ореол навколо планети
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.045, 32, 24),
      new THREE.MeshBasicMaterial({ color: atmoColor, transparent: true, opacity: 0.16, side: THREE.BackSide })
    );
    group.add(atmo);

    if (hasRing) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 1.32, radius * 2.15, 72),
        new THREE.MeshStandardMaterial({ color: ringColor, side: THREE.DoubleSide, transparent: true, opacity: 0.55, roughness: 0.6 })
      );
      ring.rotation.set(Math.PI / 2.25, -0.18, 0);
      group.add(ring);
    }

    group.position.set(...pos);
    group.userData = { name, planetClass, suitReq, resourceName, resourceColor, mesh };
    scene.add(group);
    planets.push(group);
    return group;
  };

  // --- СИСТЕМА 1: АЛЬФА (7 деталізованих планет) ---
  addPlanet("Альфа-1 (Терра-Прайм)", "EARTH_BIOSPHERE (0)", "Цивільний / Вакуумний", "Кисень, Вода, Біо-ресурси", 0x10b981, 18, 'earth', 0x38bdf8, [75, 10, 15]);
  addPlanet("Альфа-2 (Сонячна #2)", "SOLAR_ENERGY (2)", "SUIT_SOLAR_COOLING (3)", "Сонячні енергокомірки", 0xf59e0b, 38, 'solar', 0xf97316, [-15, -12, -25], true, 0xfde68a);
  addPlanet("Альфа-3 (Кріо-Світ)", "ICE_RICH (1)", "SUIT_CRYO_THERMAL (2)", "Кріо-кристали та Лід", 0x38bdf8, 22, 'ice', 0x7dd3fc, [115, 35, -150], true, 0xbae6fd);
  addPlanet("Альфа-4 (Кислотний Світ)", "ACID_RICH (3)", "SUIT_ACID_HAZMAT (4)", "Кислотні ізотопи", 0xa3e635, 16, 'acid', 0xa3e635, [130, -18, -75]);
  addPlanet("Альфа-5 (Меркурій-Солар)", "SOLAR_ENERGY (2)", "SUIT_SOLAR_COOLING (3)", "Концентрат плазми", 0xfb923c, 11, 'solar', 0xfb923c, [-95, 18, -90]);
  addPlanet("Альфа-6 (Газовий Гігант)", "SOLAR_ENERGY (2)", "SUIT_SOLAR_COOLING (3)", "Паливо Гелій-3", 0xfbbf24, 32, 'gas', 0xfde68a, [-125, -38, -220], true, 0xfef08a);
  addPlanet("Альфа-7 (Крижаний Рубіж)", "ICE_RICH (1)", "SUIT_CRYO_THERMAL (2)", "Глибокий кріо-кристал", 0x7dd3fc, 24, 'ice', 0x38bdf8, [-210, 25, -115]);

  // --- СИСТЕМА 2: БЕТА (7 деталізованих планет, зсув X + 1400) ---
  addPlanet("Бета-1 (Нова Земля)", "EARTH_BIOSPHERE (0)", "Цивільний / Вакуумний", "Органіка та Кисень", 0x34d399, 20, 'earth', 0x38bdf8, [1480, 16, 20]);
  addPlanet("Бета-2 (Геліос-II)", "SOLAR_ENERGY (2)", "SUIT_SOLAR_COOLING (3)", "Сонячні батареї", 0xfbbf24, 34, 'gas', 0xf59e0b, [1390, -10, -20], true, 0xfde047);
  addPlanet("Бета-3 (Гляціс)", "ICE_RICH (1)", "SUIT_CRYO_THERMAL (2)", "Чистий кріо-кристал", 0x38bdf8, 25, 'ice', 0x7dd3fc, [1510, 38, -175], true, 0x7dd3fc);
  addPlanet("Бета-4 (Сульфур)", "ACID_RICH (3)", "SUIT_ACID_HAZMAT (4)", "Кислотний каталізатор", 0xa3e635, 17, 'acid', 0x84cc16, [1535, -20, -70]);
  addPlanet("Бета-5 (Спалах)", "SOLAR_ENERGY (2)", "SUIT_SOLAR_COOLING (3)", "Термо-кристали", 0xf97316, 13, 'solar', 0xf97316, [1310, 14, -85]);
  addPlanet("Бета-6 (Корозія)", "ACID_RICH (3)", "SUIT_ACID_HAZMAT (4)", "Важкі ізотопи", 0x84cc16, 28, 'acid', 0xa3e635, [1280, -35, -210]);
  addPlanet("Бета-7 (Абсолютний Нуль)", "ICE_RICH (1)", "SUIT_CRYO_THERMAL (2)", "Квантовий лід", 0x22d3ee, 22, 'ice', 0x38bdf8, [1180, 25, -105]);

  return {
    list: planets,
    update() {
      for (const p of planets) p.userData.mesh.rotation.y += 0.001;
    }
  };
}