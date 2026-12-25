export function initAsteroidBelts() {
  const BELTS = [
    { name: "☄️ Астероїди Альфа", x: 245, y: 14, z: -210 },
    { name: "☄️ Астероїди Бета", x: -255, y: -12, z: -200 },
    { name: "☄️ Астероїди Гамма", x: -230, y: 18, z: 235 },
    { name: "☄️ Астероїди Дельта", x: 240, y: -10, z: 225 }
  ];
  window.ASTEROID_BELTS = BELTS;

  const wait = setInterval(() => {
    const THREE = window.THREE, core = window._threeCore, scene = core?.scene;
    if (!THREE || !scene) return;
    clearInterval(wait);

    const rockMat = new THREE.MeshStandardMaterial({ color: 0x78716c, metalness: 0.55, roughness: 0.75 });
    const oreMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.9, metalness: 0.8, roughness: 0.3 });

    const moved = [];
    scene.traverse(o => {
      if (o.isMesh && !o.userData?.beltDone) {
        const gType = o.geometry?.type || "";
        const rad = o.geometry?.parameters?.radius || 0;
        if ((gType.includes("Dodecahedron") || gType.includes("Icosahedron") || (gType === "SphereGeometry" && rad > 0.5 && rad < 6.5)) && o.position.y < 400) {
          o.userData.beltDone = true;
          moved.push(o);
        }
      }
    });

    moved.forEach((m, idx) => {
      const b = BELTS[idx % BELTS.length];
      const a = idx * 1.7;
      const dist = 14 + (idx % 5) * 11;
      m.position.set(b.x + Math.cos(a) * dist, b.y + Math.sin(idx) * 12, b.z + Math.sin(a) * dist);
    });

    BELTS.forEach((b, bi) => {
      const grp = new THREE.Group();
      grp.position.set(b.x, b.y, b.z);
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const r = 16 + (i % 4) * 12;
        const size = 2.2 + (i % 3) * 1.4;
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 0), i % 3 === 0 ? oreMat : rockMat);
        rock.position.set(Math.cos(ang) * r, ((i % 5) - 2) * 5, Math.sin(ang) * r);
        rock.rotation.set(i, i * 0.7, 0);
        grp.add(rock);
      }
      const cv = document.createElement("canvas"); cv.width = 360; cv.height = 64;
      const cx = cv.getContext("2d"); cx.fillStyle = "rgba(15,10,5,0.85)"; cx.fillRect(6, 8, 348, 48);
      cx.strokeStyle = "#f59e0b"; cx.lineWidth = 2.5; cx.strokeRect(6, 8, 348, 48);
      cx.fillStyle = "#fbbf24"; cx.font = "bold 20px sans-serif"; cx.textAlign = "center";
      cx.fillText(b.name, 180, 39);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
      sp.position.set(0, 18, 0); sp.scale.set(22, 3.8, 1);
      grp.add(sp);
      scene.add(grp);
    });
  }, 500);
}