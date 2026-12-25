export function initPlanetWeather({ THREE, scene, groundGeo }) {
  const COUNT = 450;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 140;
    pos[i * 3 + 1] = Math.random() * 45;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 140;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.45, transparent: true, opacity: 0.75 });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let mode = "dust";

  const deformTerrain = (biome) => {
    if (!groundGeo) return;
    const attr = groundGeo.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      const x = attr.getX(i), y = attr.getY(i);
      const dist = Math.hypot(x, y + 12);
      if (dist < 22) { attr.setZ(i, 0); continue; }
      let h = 0;
      if (biome === "snow") {
        h = Math.abs(Math.sin(x * 0.16) * Math.cos(y * 0.16)) * 10.5 - 1.5;
      } else if (biome === "embers") {
        const c1 = Math.hypot(x - 35, y - 20), c2 = Math.hypot(x + 40, y + 15);
        h = (Math.sin(x * 0.08) + Math.cos(y * 0.08)) * 2.2;
        if (c1 < 24) h -= Math.cos((c1 / 24) * Math.PI * 0.5) * 7.5;
        if (c2 < 20) h -= Math.cos((c2 / 20) * Math.PI * 0.5) * 6.0;
      } else if (biome === "rain") {
        const raw = Math.sin(x * 0.11) * Math.cos(y * 0.09) * 6.5;
        h = Math.round(raw / 1.8) * 1.8;
      } else if (biome === "storm") {
        h = Math.sin(x * 0.07 + Math.sin(y * 0.05) * 2.0) * 4.2;
      } else {
        h = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 3.5 + Math.sin(x * 0.31 + y * 0.17) * 0.9;
      }
      attr.setZ(i, h);
    }
    attr.needsUpdate = true;
    groundGeo.computeVertexNormals();
  };

  return {
    applyTheme(colHex, name = "", sunLight) {
      const n = (name || "").toLowerCase();
      if (colHex === 0x38bdf8 || n.includes("кріо") || n.includes("криж") || n.includes("ice")) {
        mode = "snow";
        scene.background.setHex(0x0c2438);
        scene.fog.color.setHex(0x163d5c);
        scene.fog.density = 0.015;
        mat.color.setHex(0xe0f2fe);
        mat.size = 0.55;
        if (sunLight) sunLight.color.setHex(0xbae6fd);
      } else if (colHex === 0xf59e0b || n.includes("соняч") || n.includes("геліос") || n.includes("вулкан")) {
        mode = "embers";
        scene.background.setHex(0x2b0d04);
        scene.fog.color.setHex(0x4a1606);
        scene.fog.density = 0.018;
        mat.color.setHex(0xf97316);
        mat.size = 0.5;
        if (sunLight) sunLight.color.setHex(0xfdba74);
      } else if (colHex === 0xa3e635 || n.includes("кислот") || n.includes("токсич") || n.includes("acid")) {
        mode = "rain";
        scene.background.setHex(0x0b220d);
        scene.fog.color.setHex(0x163b18);
        scene.fog.density = 0.02;
        mat.color.setHex(0xa3e635);
        mat.size = 0.35;
        if (sunLight) sunLight.color.setHex(0xd9f99d);
      } else if (colHex === 0xfbbf24 || n.includes("газ") || n.includes("гігант") || n.includes("буря")) {
        mode = "storm";
        scene.background.setHex(0x241336);
        scene.fog.color.setHex(0x3b1f54);
        scene.fog.density = 0.017;
        mat.color.setHex(0xfde68a);
        mat.size = 0.45;
        if (sunLight) sunLight.color.setHex(0xfef08a);
      } else {
        mode = "dust";
        scene.background.setHex(0x0f2537);
        scene.fog.color.setHex(0x1b3b52);
        scene.fog.density = 0.01;
        mat.color.setHex(0xfef9c3);
        mat.size = 0.35;
        if (sunLight) sunLight.color.setHex(0xfffbeb);
      }
      deformTerrain(mode);
    },
    update() {
      const arr = geo.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        const ix = i * 3, iy = i * 3 + 1;
        if (mode === "snow") {
          arr[iy] -= 0.14;
          arr[ix] += Math.sin(Date.now() * 0.001 + i) * 0.05;
        } else if (mode === "embers") {
          arr[iy] += 0.16;
          arr[ix] += Math.cos(Date.now() * 0.002 + i) * 0.06;
        } else if (mode === "rain") {
          arr[iy] -= 0.65;
          arr[ix] += 0.08;
        } else if (mode === "storm") {
          arr[ix] += 0.55;
          arr[iy] += Math.sin(Date.now() * 0.003 + i) * 0.04;
        } else {
          arr[iy] += Math.sin(Date.now() * 0.001 + i) * 0.015;
          arr[ix] += 0.04;
        }
        if (arr[iy] < 0) arr[iy] = 45;
        if (arr[iy] > 45) arr[iy] = 0;
        if (arr[ix] > 70) arr[ix] = -70;
        if (arr[ix] < -70) arr[ix] = 70;
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}
