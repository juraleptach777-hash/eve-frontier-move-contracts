import { initPlanetNetwork } from "./planet_network.js";
import { initPlanetWeather } from "./weather_biomes.js";
export function initSurface({ THREE, camera }, keys, mouseMining, alienRaces) {
  const scene = new THREE.Scene();
  window._surfScene = scene;
  
  scene.background = new THREE.Color(0x1c1208);
  scene.fog = new THREE.FogExp2(0x1c1208, 0.012);
  scene.add(new THREE.AmbientLight(0xe4edff, 0.75));
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.4); sun.position.set(40, 80, 30); scene.add(sun);

  const groundGeo = new THREE.PlaneGeometry(2400, 2400, 256, 256);
  const weather = initPlanetWeather({ THREE, scene, groundGeo });
  const posAttr = groundGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i), y = posAttr.getY(i);
    posAttr.setZ(i, Math.hypot(x, y) < 18 ? 0 : (Math.sin(x * 0.12) * Math.cos(y * 0.12) * 3.5 + Math.random() * 0.8));
  }
  groundGeo.computeVertexNormals();
  const groundMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85, flatShading: false });
  window._groundMat = groundMat;
  const ground = new THREE.Mesh(groundGeo, groundMat); ground.rotation.x = -Math.PI / 2; scene.add(ground);

  const gate = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.4, 8, 28), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9 }));
  const portal = new THREE.Mesh(new THREE.CircleGeometry(3.8, 28), new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
  gate.add(ring, portal); gate.position.set(0, 4.2, -18);
  // Припаркований корабель гравця на поверхні планети (для зльоту в космос)
  const landedShip = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.ConeGeometry(2.6, 7.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.85, roughness: 0.25 })
  );
  hull.rotation.x = Math.PI / 2;
  const wing = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.35, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9 })
  );
  const thrusterGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  thrusterGlow.position.z = -3.8;
  landedShip.add(hull, wing, thrusterGlow);
  landedShip.position.set(18, 2.2, 14);
  scene.add(landedShip); gate.scale.setScalar(1.3); scene.add(gate);

  const crystals = new Array();
  const crysMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.6, flatShading: false });
  for (let i = 0; i < 10; i++) {
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(1.1 + Math.random(), 0), crysMat);
    const a = (i / 10) * Math.PI * 2, d = 22 + Math.random() * 40;
    c.position.set(Math.cos(a) * d, 1.2, Math.sin(a) * d);
    c.userData = { type: 'crystal' };
    scene.add(c); crystals.push(c);
  }

  const foods = new Array();
  const foodMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.5, flatShading: false });
  for (let i = 0; i < 10; i++) {
    const f = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), foodMat);
    const a = (i / 10) * Math.PI * 2 + 0.3, d = 16 + Math.random() * 35;
    f.position.set(Math.cos(a) * d, 0.9, Math.sin(a) * d);
    f.userData = { type: 'food' };
    scene.add(f); foods.push(f);
  }

  const monsters = new Array();
  for (let i = 0; i < 6; i++) {
    const isTank = i % 2 === 1;
    const sc = isTank ? 1.6 : 0.85;
    const maxHp = isTank ? 8 : 2;
    const m = new THREE.Group();
    const monMat = new THREE.MeshStandardMaterial({
      color: isTank ? 0x581c87 : 0xb91c1c, emissive: isTank ? 0x3b0764 : 0x7f1d1d, emissiveIntensity: 0.45, flatShading: false
    });
    const mBody = new THREE.Mesh(new THREE.ConeGeometry(1.2 * sc, 2.2 * sc, 5), monMat); mBody.position.y = 1.1 * sc;
    const mEye = new THREE.Mesh(new THREE.SphereGeometry(0.35 * sc, 8, 8), new THREE.MeshBasicMaterial({ color: isTank ? 0x38bdf8 : 0xfacc15 })); mEye.position.set(0, 1.5 * sc, 0.8 * sc);
    const hitBox = new THREE.Mesh(new THREE.SphereGeometry(2.8 * sc, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
    m.add(mBody, mEye, hitBox);
    const a = (i / 6) * Math.PI * 2, d = 26 + Math.random() * 25;
    m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    m.userData = { name: isTank ? "Броньований Голіаф" : "Швидкий Стрибун", hp: maxHp, maxHp, walkAngle: a, speed: isTank ? 0.014 : 0.052 };
    scene.add(m); monsters.push(m);
  }

  // Деталізована 3D-модель інопланетянина зі змінними частинами тіла
  const explorer = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.35 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.35, roughness: 0.2 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.6 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.0, 4, 8), bodyMat); body.position.y = 1.05;
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 12), headMat); helmet.position.set(0, 1.75, 0.12);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.85, 0.4), packMat); pack.position.set(0, 1.2, -0.4);

  // Антени / роги інопланетянина
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.55, 6), headMat);
  hornL.position.set(-0.22, 2.15, 0.1); hornL.rotation.z = 0.35;
  const hornR = hornL.clone();
  hornR.position.set(0.22, 2.15, 0.1); hornR.rotation.z = -0.35;

  // Псіонічний ореол (для магічних/енергетичних рас)
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 6, 20), new THREE.MeshBasicMaterial({ color: 0xd946ef }));
  halo.rotation.x = Math.PI / 2; halo.position.set(0, 2.25, 0.1);

  explorer.add(body, helmet, pack, hornL, hornR, halo);
  scene.add(explorer);
  const net = initPlanetNetwork({ THREE, scene, explorer });

  const beamMat = new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0 });
  const beamGeo = new THREE.BufferGeometry().setFromPoints(new Array(new THREE.Vector3(), new THREE.Vector3())); scene.add(new THREE.Line(beamGeo, beamMat));

  let vy = 0, mineTick = 0, hitTick = 0, planetName = "Планета";

  return {
    scene,
    applyRaceLook(r) {
      if (!r) return;
      bodyMat.color.setHex(r.bodyCol);
      headMat.color.setHex(r.headCol);
      headMat.emissive.setHex(r.headCol);
      packMat.color.setHex(r.packCol);
      halo.material.color.setHex(r.headCol);
      explorer.scale.set(r.sx || 1, r.sy || 1, r.sx || 1);
      // Показуємо антени/ореол залежно від раси
      const hasHorns = ['xeno', 'golem', 'ifrit', 'spectre'].includes(r.id);
      const hasHalo = ['psionic', 'archon', 'volt', 'symbiont'].includes(r.id);
      hornL.visible = hasHorns; hornR.visible = hasHorns;
      halo.visible = hasHalo;
    },
    setPlanetTheme(col, name) {
      groundMat.color.setHex(col); groundMat.roughness = 0.92; groundMat.metalness = 0.0; crysMat.color.setHex(col); crysMat.emissive.setHex(col);
      if (name) planetName = name; window._landTime = Date.now();
      weather.applyTheme(col, planetName, sun);
      explorer.position.set(0, 0, 2); explorer.rotation.y = 0;
    },
    update(onExit) {
      weather.update();
      portal.rotation.z += 0.02; halo.rotation.z += 0.04;
      for (const c of crystals) c.rotation.y += 0.015;
      for (const f of foods) f.rotation.y -= 0.012;

      for (const m of monsters) {
        if (!m.visible) continue;
        m.userData.walkAngle += 0.0035;
        m.position.x += Math.cos(m.userData.walkAngle) * (m.userData.speed || 0.025);
        m.position.z += Math.sin(m.userData.walkAngle) * (m.userData.speed || 0.025);
        m.lookAt(explorer.position.x, 0, explorer.position.z);
      }

      const r = alienRaces ? alienRaces.getCurrent() : { speedMult: 1, jumpMult: 1, mineMult: 1, dmgMult: 1, foodMult: 1 };
      const speed = (keys.boost ? 0.35 : 0.18) * (r.speedMult || 1);
      if (keys.left) explorer.rotation.y += 0.045;
      if (keys.right) explorer.rotation.y -= 0.045;
      if (keys.forward) explorer.translateZ(speed);
      if (keys.back) explorer.translateZ(-speed * 0.6);
      if (keys.fire && explorer.position.y <= 0.01) vy = 0.28 * (r.jumpMult || 1);
      explorer.position.y += vy;
      if (explorer.position.y > 0) vy -= 0.015; else { explorer.position.y = 0; vy = 0; }

      const mode = mouseMining ? mouseMining.getMode() : 'mining';
      const firing = mouseMining ? mouseMining.isFiring() : false;
      const hand = new THREE.Vector3(explorer.position.x, explorer.position.y + 1.3, explorer.position.z);

      if (mode === 'weapon' && firing) {
        beamMat.color.setHex(0xef4444);
        const hitMon = mouseMining.getTarget(explorer.position, monsters.filter(m => m.visible), 35);
        const aim = hitMon ? new THREE.Vector3(hitMon.position.x, 1.2, hitMon.position.z) : mouseMining.getAimPoint(45);
        beamGeo.setFromPoints(new Array(hand, aim));
        beamMat.opacity = (Date.now() % 120 > 40) ? 1.0 : 0.25;
        if (hitMon && ++hitTick % 15 === 0) {
          hitMon.userData.hp -= (r.dmgMult || 1);
          if (hitMon.userData.hp <= 0) {
            mouseMining.addKill(hitMon.userData.name);
            hitMon.visible = false; hitMon.userData.hp = hitMon.userData.maxHp;
            setTimeout(() => { hitMon.visible = true; }, 4000);
          }
        }
      } else if (mode === 'mining' && mouseMining) {
        const harvestables = [...crystals, ...foods];
        const hit = mouseMining.getTarget(explorer.position, harvestables, 28);
        if (hit) {
          beamMat.color.setHex(hit.userData.type === 'food' ? 0x22c55e : 0xf59e0b);
          beamGeo.setFromPoints(new Array(hand, hit.position.clone()));
          beamMat.opacity = 0.95;
          if (++mineTick % 25 === 0) {
            if (hit.userData.type === 'food') { for (let k = 0; k < (r.foodMult || 1); k++) mouseMining.addFood(); }
            else { for (let k = 0; k < (r.mineMult || 1); k++) mouseMining.addCargo("Поверхневий кристал", planetName); }
          }
        } else { beamMat.opacity = 0; mineTick = 0; }
      } else { beamMat.opacity = 0; mineTick = 0; hitTick = 0; }

      net.update(onExit);
      if (window.IS_ON_SURFACE !== false && (Date.now() - (window._landTime || 0) > 3000) && Math.hypot(explorer.position.x - landedShip.position.x, explorer.position.z - landedShip.position.z) < 6.0 && onExit) { net.setVisible(false); explorer.position.set(0, 0, 2); window.IS_ON_SURFACE = false; if (window.exitSurface) window.exitSurface(); else if (onExit) onExit(); const lg = document.getElementById("log"); if (lg) lg.textContent += "\n[КОРАБЕЛЬ] Посадка в кабіну та зліт на орбіту!"; return; }
      const off = mouseMining ? mouseMining.getCameraOffset(7.5, 2.5, explorer.rotation.y) : new THREE.Vector3(0, 3.6, -7.5);
      camera.position.lerp(explorer.position.clone().add(off), 0.12);
      camera.lookAt(explorer.position.x, explorer.position.y + 1.5, explorer.position.z);
    }
  };
}

