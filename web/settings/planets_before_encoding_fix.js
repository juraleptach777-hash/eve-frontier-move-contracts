export function initPlanets({ THREE, scene }) {
  const planets = new Array();

  const makePlanetTexture = (style) => {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 1024;
    const ctx = c.getContext('2d'); ctx.scale(4, 4);

    if (style === 'earth') {
      ctx.fillStyle = '#0369a1'; ctx.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 38; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#eab308' : '#15803d';
        ctx.beginPath();
        ctx.ellipse(Math.random() * 512, 30 + Math.random() * 196, 18 + Math.random() * 45, 10 + Math.random() * 25, Math.random() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(0, 0, 512, 18); ctx.fillRect(0, 238, 512, 18);
    } else if (style === 'gas') {
      const bands = ['#78350f', '#d97706', '#fde68a', '#b45309', '#fef3c7', '#92400e', '#f59e0b'];
      for (let y = 0; y < 256; y += 8) {
        ctx.fillStyle = bands[(y / 8) % bands.length];
        ctx.fillRect(0, y, 512, 9);
      }
      ctx.fillStyle = 'rgba(220, 38, 38, 0.55)';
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
      ctx.fillStyle = '#365314'; ctx.fillRect(0, 0, 512, 256);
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

  const sharedGeo = new THREE.SphereGeometry(1, 96, 64);
  const sharedRingGeo = new THREE.RingGeometry(1.32, 2.15, 48);

  const addPlanet = (name, planetClass, suitReq, resourceName, resourceColor, radius, texKey, atmoColor, pos, hasRing = false, ringColor = 0xfde68a, systemId = 1) => {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(
      sharedGeo,
      new THREE.MeshStandardMaterial({ map: textures[texKey], bumpMap: textures[texKey], bumpScale: 0.85, roughness: 0.65, metalness: 0.12 })
    );
    mesh.scale.setScalar(radius);
    group.add(mesh);

    const atmo = new THREE.Mesh(
      sharedGeo,
      new THREE.MeshBasicMaterial({ color: atmoColor, transparent: true, opacity: 0.16, side: THREE.BackSide })
    );
    atmo.scale.setScalar(radius * 1.045);
    group.add(atmo);

    if (hasRing) {
      const ring = new THREE.Mesh(
        sharedRingGeo,
        new THREE.MeshStandardMaterial({ color: ringColor, side: THREE.DoubleSide, transparent: true, opacity: 0.55, roughness: 0.6 })
      );
      ring.scale.setScalar(radius);
      ring.rotation.set(Math.PI / 2.25, -0.18, 0);
      group.add(ring);
    }

    group.position.set(...pos);
    group.userData = { name, planetClass, suitReq, resourceName, resourceColor, mesh, systemId, radius };
    scene.add(group);
    planets.push(group);
    return group;
  };

  let s = 777;
  const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const randInt = (min, max) => Math.floor(rand() * (max - min + 1)) + min;

  const RACES = ["РљСЃРµРЅРѕ", "Р“РѕР»РµРј", "РџСЃС–РѕРЅС–Рє", "РЎРёРјР±С–РѕРЅС‚", "Р†С„СЂС–С‚", "РђСЂС…РѕРЅС‚", "Р’РѕР»СЊС‚", "РЎРїРµРєС‚СЂ"];
  const PREFIXES = ["Р СѓРґРЅР°", "РџСЂРѕРј-РЎС–С‚СЊ", "РђР»СЊС„Р°", "Р‘РµС‚Р°", "Р“Р°РјРјР°", "Р”РµР»СЊС‚Р°", "РћРјРµРіР°", "РЎС–СЂС–СѓСЃ", "Р’РµРіР°", "РђР»СЊС‚Р°С—СЂ", "Р С–РіРµР»СЊ", "РђРЅС‚Р°СЂРµСЃ", "РљСЂРѕРЅРѕСЃ", "Р•Р»С–Р·С–СѓРј", "РўР°Сѓ", "Р—РµС‚Р°", "Р•РїСЃРёР»РѕРЅ", "РќРµРєСЃСѓСЃ", "Р“РµР»С–РѕСЃ", "РўРёС‚Р°РЅС–СЃ"];
  const TEMPLATES = [
    { cls: "EARTH_BIOSPHERE (0)", suit: "Р‘РµР· СЃРєР°С„Р°РЅРґСЂР° / Р‘Р°Р·РѕРІРёР№", res: "РљРёСЃРµРЅСЊ, Р’РѕРґР°, Р‡Р¶Р° (Р‘С–РѕСЃС„РµСЂР°)", rCol: 0x10b981, tex: "earth", atmo: 0x38bdf8 },
    { cls: "SOLAR_ENERGY (2)", suit: "SUIT_SOLAR_COOLING (3)", res: "РЎРѕРЅСЏС‡РЅР° РїР»Р°Р·РјР°, РўРёС‚Р°РЅ", rCol: 0xf59e0b, tex: "solar", atmo: 0xf97316 },
    { cls: "ICE_RICH (1)", suit: "SUIT_CRYO_THERMAL (2)", res: "РљСЂС–Рѕ-РєСЂРёСЃС‚Р°Р»Рё, Р”РµР№С‚РµСЂС–Р№", rCol: 0x38bdf8, tex: "ice", atmo: 0x7dd3fc },
    { cls: "ACID_RICH (3)", suit: "SUIT_ACID_HAZMAT (4)", res: "Р С–РґРєС–СЃРЅР° СЂСѓРґР°, Р†Р·РѕС‚РѕРїРё", rCol: 0xa3e635, tex: "acid", atmo: 0xa3e635 },
    { cls: "GAS_GIANT (2)", suit: "SUIT_SOLAR_COOLING (3)", res: "Р“РµР»С–Р№-3, РџР°Р»РёРІРЅРёР№ РіР°Р·", rCol: 0xfbbf24, tex: "gas", atmo: 0xfde68a }
  ];

  const systems = [];

  for (let sysId = 1; sysId <= 100; sysId++) {
    const planetCount = randInt(10, 20);
    const raceName = RACES[(sysId - 1) % RACES.length];
    const baseName = sysId === 1 ? "Р СѓРґРЅР°" : sysId === 2 ? "РџСЂРѕРј-РЎС–С‚СЊ" : `${PREFIXES[(sysId - 1) % PREFIXES.length]}-${sysId}`;

    let cx = 0, cz = 0;
    if (sysId === 2) { cx = 120000; cz = 0; }
    else if (sysId > 2) {
      const angle = sysId * 0.65;
      const dist = 120000 * Math.sqrt(sysId - 1);
      cx = Math.round(Math.cos(angle) * dist);
      cz = Math.round(Math.sin(angle) * dist);
    }

    const sysPlanets = [];
    for (let p = 1; p <= planetCount; p++) {
      const tpl = p === 1 ? TEMPLATES[0] : TEMPLATES[randInt(0, TEMPLATES.length - 1)];
      const radius = tpl.tex === "gas" ? randInt(28, 38) : randInt(13, 25);
      const hasRing = (tpl.tex === "gas" || tpl.tex === "ice") && rand() > 0.55;

      const orbitR = 2000 + p * 3500;
      const angle = (p * 1.15) + rand() * 0.4;
      const px = Math.round(cx + Math.cos(angle) * orbitR);
      const py = randInt(-28, 28);
      const pz = Math.round(cz + Math.sin(angle) * orbitR);

      const pName = `${baseName}-${p}`;
      addPlanet(pName, tpl.cls, tpl.suit, tpl.res, tpl.rCol, radius, tpl.tex, tpl.atmo, [px, py, pz], hasRing, 0xfde68a, sysId);

      sysPlanets.push({
        index: p,
        name: pName,
        planetClass: tpl.cls,
        suitReq: tpl.suit,
        resourceName: tpl.res,
        position: { x: px, y: py, z: pz }
      });
    }

    systems.push({
      id: sysId,
      name: baseName,
      raceName,
      dangerLevel: sysId <= 10 ? 1 : sysId <= 40 ? 2 : sysId <= 75 ? 3 : 4,
      gateFee: sysId <= 10 ? 50 : sysId <= 40 ? 150 : sysId <= 75 ? 400 : 1000,
      coords: { x: cx, y: 0, z: cz },
      planetCount,
      planets: sysPlanets
    });
  }

  window.GALAXY_DATA = {
    totalSystems: systems.length,
    totalPlanets: planets.length,
    systems,
    getSystem: (id) => systems[id - 1] || systems[0]
  };

  return {
    list: planets,
    systems,
    update(cameraPos) {
      for (const p of planets) {
        if (cameraPos) {
          const dx = p.position.x - cameraPos.x;
          const dz = p.position.z - cameraPos.z;
          const near = (dx * dx + dz * dz) < 6400000000;
          p.visible = near;
          if (!near) continue;
        }
        p.userData.mesh.rotation.y += 0.001;
      }
    }
  };
}
