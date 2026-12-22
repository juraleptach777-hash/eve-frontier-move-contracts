export function initPlanets({ THREE, scene }) {
  const planets = new Array();

  const addPlanet = (name, planetClass, suitReq, resourceName, resourceColor, radius, color, pos, hasRing = false, ringColor = 0xfde68a) => {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(radius, 4),
      new THREE.MeshStandardMaterial({ color, roughness: 0.65, flatShading: true })
    );
    group.add(mesh);

    if (hasRing) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 1.3, radius * 2.0, 64),
        new THREE.MeshStandardMaterial({ color: ringColor, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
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

  // --- СИСТЕМА 1: АЛЬФА (7 планет на основі 4 класів із planetary_expedition.move) ---
  addPlanet("Альфа-1 (Терра-Прайм)", "EARTH_BIOSPHERE (0)", "Цивільний / Вакуумний", "Кисень, Вода, Біо-ресурси", 0x10b981, 18, 0x059669, [75, 10, 15]);
  addPlanet("Альфа-2 (Сонячна #2)", "SOLAR_ENERGY (2)", "SUIT_SOLAR_COOLING (3)", "Сонячні енергокомірки", 0xf59e0b, 38, 0xd97706, [-15, -12, -25], true, 0xfde68a);
  addPlanet("Альфа-3 (Кріо-Світ)", "ICE_RICH (1)", "SUIT_CRYO_THERMAL (2)", "Кріо-кристали та Лід", 0x38bdf8, 22, 0x0284c7, [115, 35, -150], true, 0xbae6fd);
  addPlanet("Альфа-4 (Кислотний Світ)", "ACID_RICH (3)", "SUIT_ACID_HAZMAT (4)", "Кислотні ізотопи", 0xa3e635, 16, 0x65a30d, [130, -18, -75]);
  addPlanet("Альфа-5 (Меркурій-Солар)", "SOLAR_ENERGY (2)", "SUIT_SOLAR_COOLING (3)", "Концентрат плазми", 0xfb923c, 11, 0xea580c, [-95, 18, -90]);
  addPlanet("Альфа-6 (Токсичний Гігант)", "ACID_RICH (3)", "SUIT_ACID_HAZMAT (4)", "Рідкісні кислоти", 0x84cc16, 30, 0x4d7c0f, [-125, -38, -220]);
  addPlanet("Альфа-7 (Крижаний Рубіж)", "ICE_RICH (1)", "SUIT_CRYO_THERMAL (2)", "Глибокий кріо-кристал", 0x7dd3fc, 24, 0x0369a1, [-210, 25, -115]);

  // --- СИСТЕМА 2: БЕТА (7 планет у сусідній системі, зсув X + 1400) ---
  addPlanet("Бета-1 (Нова Земля)", "EARTH_BIOSPHERE (0)", "Цивільний / Вакуумний", "Органіка та Кисень", 0x34d399, 20, 0x059669, [1480, 16, 20]);
  addPlanet("Бета-2 (Геліос-II)", "SOLAR_ENERGY (2)", "SUIT_SOLAR_COOLING (3)", "Сонячні батареї", 0xfbbf24, 34, 0xd97706, [1390, -10, -20], true, 0xfde047);
  addPlanet("Бета-3 (Гляціс)", "ICE_RICH (1)", "SUIT_CRYO_THERMAL (2)", "Чистий кріо-кристал", 0x38bdf8, 25, 0x0284c7, [1510, 38, -175], true, 0x7dd3fc);
  addPlanet("Бета-4 (Сульфур)", "ACID_RICH (3)", "SUIT_ACID_HAZMAT (4)", "Кислотний каталізатор", 0xa3e635, 17, 0x65a30d, [1535, -20, -70]);
  addPlanet("Бета-5 (Спалах)", "SOLAR_ENERGY (2)", "SUIT_SOLAR_COOLING (3)", "Термо-кристали", 0xf97316, 13, 0xc2410c, [1310, 14, -85]);
  addPlanet("Бета-6 (Корозія)", "ACID_RICH (3)", "SUIT_ACID_HAZMAT (4)", "Важкі ізотопи", 0x84cc16, 28, 0x3f6212, [1280, -35, -210]);
  addPlanet("Бета-7 (Абсолютний Нуль)", "ICE_RICH (1)", "SUIT_CRYO_THERMAL (2)", "Квантовий лід", 0x22d3ee, 22, 0x0891b2, [1180, 25, -105]);

  return {
    list: planets,
    update() {
      for (const p of planets) p.userData.mesh.rotation.y += 0.0008;
    }
  };
}
