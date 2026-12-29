import * as THREE from "three";
import { box, cyl, glowMaterial, litMaterial, merge, sphere } from "./kit.js";

/*
  City around Diepenhorst Tower.

  Streets, sidewalks, and window grids are merged or instanced. Low tier
  hides pedestrians, extra cars, rooftop clutter, and distant blocks.
*/

function canvasTex(draw, w, h, repeat) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  if (repeat) tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  return tex;
}

export function buildCity(scene) {
  const group = new THREE.Group();
  group.name = "city";
  scene.add(group);

  const streetMap = canvasTex((g, w, h) => {
    g.fillStyle = "#3a424c";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#2a3138";
    for (let i = 0; i < 8; i += 1) {
      g.fillRect(i * 64, 0, 42, h);
      g.fillRect(0, i * 64, w, 42);
    }
    g.fillStyle = "#cfc6b6";
    for (let i = 0; i < 8; i += 1) {
      g.fillRect(i * 64 + 42, 0, 10, h);
      g.fillRect(0, i * 64 + 42, w, 10);
    }
    g.strokeStyle = "#f4f1ea";
    g.setLineDash([10, 10]);
    g.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      g.beginPath();
      g.moveTo(i * 64 + 21, 0);
      g.lineTo(i * 64 + 21, h);
      g.moveTo(0, i * 64 + 21);
      g.lineTo(w, i * 64 + 21);
      g.stroke();
    }
    g.setLineDash([]);
    g.fillStyle = "#efe8dc";
    for (let i = 0; i < 8; i += 1) {
      for (let k = 0; k < 5; k += 1) {
        g.fillRect(i * 64 + 4, 46 + k * 7, 12, 3);
        g.fillRect(46 + k * 7, i * 64 + 4, 3, 12);
      }
    }
  }, 512, 512, [8, 8]);

  const street = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 420),
    new THREE.MeshLambertMaterial({ map: streetMap, color: 0xb7c0c8 })
  );
  street.rotation.x = -Math.PI / 2;
  street.position.y = -0.92;
  street.raycast = function () {};
  group.add(street);

  const lit = [];
  const glow = [];

  // Raised sidewalks and curbs along the near grid.
  for (let i = -4; i <= 4; i += 1) {
    const p = i * 26;
    box(lit, "#cfc6b6", 420, 0.12, 2.2, 0, -0.84, p + 12.2);
    box(lit, "#cfc6b6", 2.2, 0.12, 420, p + 12.2, -0.84, 0);
    box(lit, "#8d949e", 420, 0.16, 0.18, 0, -0.8, p + 11.05);
    box(lit, "#8d949e", 0.18, 0.16, 420, p + 11.05, -0.8, 0);
  }

  // Plaza around the tower.
  box(lit, "#d9d0c2", 28, 0.08, 28, 0, -0.86, 2);
  cyl(lit, "#c4b49a", 3.2, 3.4, 0.35, 0, -0.68, 18, 24);
  cyl(glow, "#9ad7e4", 2.2, 2.2, 0.08, 0, -0.46, 18, 24);
  sphere(glow, "#e7f6ff", 0.28, 0, -0.2, 18, 12);

  // River banks.
  box(lit, "#6b7a62", 160, 0.2, 3.2, 0, -0.82, -24.2);
  box(lit, "#6b7a62", 160, 0.2, 3.2, 0, -0.82, -35.8);

  const riverMat = new THREE.MeshStandardMaterial({
    color: 0x3d7ea8,
    metalness: 0.78,
    roughness: 0.12,
    emissive: 0x0c3048,
    emissiveIntensity: 0.28,
  });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(168, 12.4), riverMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -0.7, -30);
  river.raycast = function () {};
  group.add(river);

  // Suspension bridge.
  box(lit, "#c4b49a", 8.4, 0.4, 16, 0, -0.38, -30);
  box(lit, "#8d949e", 0.28, 7.2, 0.28, -3.6, 3.1, -30);
  box(lit, "#8d949e", 0.28, 7.2, 0.28, 3.6, 3.1, -30);
  box(lit, "#d9d0c2", 8.6, 0.12, 0.18, 0, 6.5, -30);
  for (let i = 0; i < 8; i += 1) {
    box(glow, "#fff1c9", 0.08, 0.08, 0.08, -3.2 + i * 0.9, 0.05, -30);
  }

  const windowMap = canvasTex((g) => {
    g.fillStyle = "#243044";
    g.fillRect(0, 0, 64, 128);
    for (let y = 6; y < 122; y += 10) {
      for (let x = 5; x < 60; x += 10) {
        g.fillStyle = (x * 3 + y) % 20 === 0 ? "#9ad7e4" : "#f6e2b0";
        g.fillRect(x, y, 5, 6);
      }
    }
  }, 64, 128);

  const bmat = new THREE.MeshLambertMaterial({
    color: 0xc5d0da,
    map: windowMap,
    emissive: 0xffe6bf,
    emissiveMap: windowMap,
    emissiveIntensity: 0.16,
  });
  const dummy = new THREE.Object3D();

  const blocks = [];
  for (let i = -7; i <= 7; i += 1) {
    for (let j = -7; j <= 7; j += 1) {
      const x = i * 26;
      const z = j * 26;
      if (Math.abs(x) < 22 && Math.abs(z) < 22) continue;
      if (x > 16 && z > 14 && x < 56 && z < 54) continue;
      if (z < -22 && z > -40 && Math.abs(x) < 80) continue;
      const h = 9 + ((Math.abs(i * 7 + j * 5) + blocks.length) % 22);
      blocks.push({ x: x, z: z, w: 8 + (blocks.length % 5), d: 7 + ((blocks.length + 2) % 5), h: h, tint: blocks.length % 3 });
    }
  }

  const buildings = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bmat, blocks.length);
  buildings.raycast = function () {};
  const roofs = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 0.35, 1),
    new THREE.MeshLambertMaterial({ color: 0x4a5560 }),
    blocks.length
  );
  roofs.raycast = function () {};
  const hvac = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.4, 0.7, 1.1),
    new THREE.MeshLambertMaterial({ color: 0x8d949e }),
    blocks.length
  );
  hvac.raycast = function () {};
  blocks.forEach((b, n) => {
    dummy.position.set(b.x, -0.9 + b.h / 2, b.z);
    dummy.scale.set(b.w, b.h, b.d);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    buildings.setMatrixAt(n, dummy.matrix);
    dummy.position.y = -0.9 + b.h + 0.12;
    dummy.scale.set(b.w * 0.92, 1, b.d * 0.92);
    dummy.updateMatrix();
    roofs.setMatrixAt(n, dummy.matrix);
    dummy.position.set(b.x + 1.2, -0.9 + b.h + 0.55, b.z - 0.8);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    hvac.setMatrixAt(n, dummy.matrix);
  });
  group.add(buildings, roofs, hvac);

  // Setback towers and landmark crowns.
  const tallSpots = [
    [-36, -8, 9, 8, 64, 0x8aa0b4],
    [-44, 16, 7, 7, 50, 0x9aafc0],
    [8, -42, 10, 8, 70, 0x7f96aa],
    [-8, -46, 7, 8, 54, 0xb7c3cf],
    [42, -18, 8, 7, 46, 0x90a4b6],
    [-32, 30, 7, 6, 44, 0xa8b8c6],
    [18, -34, 6, 7, 40, 0x879aab],
    [-20, 38, 8, 6, 52, 0x9eb0c0],
    [36, 8, 7, 7, 42, 0x8ea2b4],
    [-50, -22, 8, 8, 38, 0xa3b4c2],
  ];
  tallSpots.forEach((spec) => {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(spec[2], spec[4], spec[3]), bmat);
    shaft.position.set(spec[0], -0.9 + spec[4] / 2, spec[1]);
    shaft.raycast = function () {};
    group.add(shaft);
    const setback = new THREE.Mesh(new THREE.BoxGeometry(spec[2] * 0.7, spec[4] * 0.22, spec[3] * 0.7), bmat);
    setback.position.set(spec[0], -0.9 + spec[4] + spec[4] * 0.08, spec[1]);
    setback.raycast = function () {};
    group.add(setback);
    const crown = new THREE.Mesh(
      new THREE.TorusGeometry(Math.max(spec[2], spec[3]) * 0.28, 0.12, 8, 18),
      new THREE.MeshBasicMaterial({ color: 0xffb15a })
    );
    crown.rotation.x = Math.PI / 2;
    crown.position.set(spec[0], -0.9 + spec[4] + spec[4] * 0.2, spec[1]);
    crown.raycast = function () {};
    group.add(crown);
  });

  // Street furniture.
  const lampCount = 48;
  const lamps = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.08, 0.1, 4.4, 8),
    new THREE.MeshLambertMaterial({ color: 0x2a3138, emissive: 0xffe6bf, emissiveIntensity: 0.05 }),
    lampCount
  );
  const bulbs = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.16, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xfff1c9 }),
    lampCount
  );
  lamps.raycast = bulbs.raycast = function () {};
  for (let i = 0; i < lampCount; i += 1) {
    const along = -90 + (i % 12) * 16;
    const side = (Math.floor(i / 12) - 1.5) * 26 + 12;
    const x = i % 2 ? along : side;
    const z = i % 2 ? side : along;
    dummy.position.set(x, 1.3, z);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    lamps.setMatrixAt(i, dummy.matrix);
    dummy.position.y = 3.55;
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  }
  group.add(lamps, bulbs);

  const benches = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.4, 0.12, 0.42),
    new THREE.MeshLambertMaterial({ color: 0x6b4a32 }),
    16
  );
  benches.raycast = function () {};
  for (let i = 0; i < 16; i += 1) {
    dummy.position.set(-18 + (i % 8) * 5, -0.62, i < 8 ? 14.4 : -14.4);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    benches.setMatrixAt(i, dummy.matrix);
  }
  group.add(benches);

  // Bus stops.
  [[16, 14], [-16, 14], [16, -14], [-16, -14]].forEach((p) => {
    box(lit, "#2a3138", 2.4, 0.08, 1.1, p[0], 1.7, p[1]);
    box(lit, "#cfd6de", 0.08, 1.8, 1.1, p[0] - 1.15, 0.1, p[1]);
    box(glow, "#7ee0ff", 1.6, 0.7, 0.04, p[0], 1.15, p[1] + 0.5);
  });

  // Traffic lights.
  const signals = [];
  [[22, 22], [-22, 22], [22, -22], [-22, -22], [22, 0], [-22, 0]].forEach((p, i) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.4, 8), new THREE.MeshLambertMaterial({ color: 0x2a3138 }));
    pole.position.set(p[0], 1.3, p[1]);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.22), new THREE.MeshBasicMaterial({ color: 0x3ddc6a }));
    lamp.position.set(p[0], 3.3, p[1]);
    pole.raycast = lamp.raycast = function () {};
    group.add(pole, lamp);
    signals.push({ lamp: lamp, phase: i });
  });

  // Signs.
  [[12, 16, "HQ"], [-12, 16, "PLAZA"], [20, -8, "RIVER"]].forEach((s) => {
    box(lit, "#1c2430", 1.4, 0.5, 0.06, s[0], 1.5, s[1]);
    box(glow, "#ffb15a", 1.2, 0.08, 0.02, s[0], 1.5, s[1] + 0.04);
  });

  // Parks and trees.
  [[-28, 8], [28, -6], [-30, -8], [8, 26], [-8, -26], [40, 18]].forEach((p) => {
    const park = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), new THREE.MeshLambertMaterial({ color: 0x3d7a45 }));
    park.rotation.x = -Math.PI / 2;
    park.position.set(p[0], -0.8, p[1]);
    park.raycast = function () {};
    group.add(park);
  });

  const treeCount = 70;
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.16, 1.4, 8), new THREE.MeshLambertMaterial({ color: 0x6b4a32 }), treeCount);
  const crowns = new THREE.InstancedMesh(new THREE.SphereGeometry(1.15, 10, 8), new THREE.MeshLambertMaterial({ color: 0x2f6f4e }), treeCount);
  trunks.raycast = crowns.raycast = function () {};
  for (let i = 0; i < treeCount; i += 1) {
    const a = (i / treeCount) * Math.PI * 2;
    const r = 16.8 + (i % 5) * 3.4;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r + 2;
    dummy.position.set(x, -0.15, z);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.y = 1.15;
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
  }
  group.add(trunks, crowns);

  // Cars, headlights, pedestrians, boats.
  const carMat = new THREE.MeshLambertMaterial({ color: 0xd8dde4, emissive: 0xfff1c9, emissiveIntensity: 0.05 });
  const cars = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 0.7, 3.8), carMat, 32);
  const cabins = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.45, 1.8), new THREE.MeshLambertMaterial({ color: 0x243044 }), 32);
  const headlights = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 0.1, 0.1), new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), 32);
  cars.raycast = cabins.raycast = headlights.raycast = function () {};
  group.add(cars, cabins, headlights);

  const people = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.16, 0.55, 4, 8), new THREE.MeshLambertMaterial({ color: 0x3a4654 }), 24);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshLambertMaterial({ color: 0xe6c2a6 }), 24);
  people.raycast = heads.raycast = function () {};
  group.add(people, heads);

  const boats = [];
  [[-18, -30], [14, -30], [36, -30]].forEach((p, i) => {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.4, 1.2), new THREE.MeshLambertMaterial({ color: i ? 0xf4efe6 : 0x1d3557 }));
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.8), new THREE.MeshLambertMaterial({ color: 0xd9d0c2 }));
    cabin.position.y = 0.4;
    boat.add(hull, cabin);
    boat.position.set(p[0], -0.42, p[1]);
    boat.traverse((obj) => { if (obj.isMesh) obj.raycast = function () {}; });
    group.add(boat);
    boats.push(boat);
  });

  // Sky, sun, moon, stars, city glow.
  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 16;
  skyCanvas.height = 256;
  const skyCtx = skyCanvas.getContext("2d");
  const skyMap = new THREE.CanvasTexture(skyCanvas);
  skyMap.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(190, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyMap, side: THREE.BackSide, depthWrite: false, fog: false })
  );
  sky.position.y = 8;
  sky.raycast = function () {};
  group.add(sky);
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(5.4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false }));
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe7eef8, fog: false }));
  sunMesh.position.set(-55, 42, -20);
  moonMesh.position.set(48, 36, -28);
  const starPositions = new Float32Array(260 * 3);
  for (let i = 0; i < 260; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const b = 0.25 + Math.random() * 1.15;
    const r = 160;
    starPositions[i * 3] = Math.cos(a) * Math.cos(b) * r;
    starPositions[i * 3 + 1] = 18 + Math.abs(Math.sin(b)) * 90;
    starPositions[i * 3 + 2] = Math.sin(a) * Math.cos(b) * r;
  }
  const stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(starPositions, 3)),
    new THREE.PointsMaterial({ color: 0xfff8ea, size: 1.5, sizeAttenuation: true, fog: false, transparent: true, opacity: 0 })
  );
  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(28, 90, 32),
    new THREE.MeshBasicMaterial({ color: 0xffc98a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = -0.7;
  sunMesh.raycast = moonMesh.raycast = stars.raycast = glowRing.raycast = function () {};
  group.add(sunMesh, moonMesh, stars, glowRing);

  function paintSky(k) {
    const gdt = skyCtx.createLinearGradient(0, 0, 0, 256);
    gdt.addColorStop(0, k > 0.55 ? "#070b16" : k > 0.25 ? "#24365c" : "#6eafdc");
    gdt.addColorStop(0.5, k > 0.55 ? "#10182a" : k > 0.25 ? "#e07a4a" : "#c5dff3");
    gdt.addColorStop(1, k > 0.55 ? "#1a2234" : k > 0.25 ? "#f0b27a" : "#dceaf4");
    skyCtx.fillStyle = gdt;
    skyCtx.fillRect(0, 0, 16, 256);
    if (k < 0.75) {
      skyCtx.fillStyle = "rgba(255,255,255,0.5)";
      [[3, 36, 3], [9, 68, 2], [5, 108, 2.4], [12, 88, 1.8], [7, 48, 1.6]].forEach((c) => {
        skyCtx.beginPath();
        skyCtx.ellipse(c[0], c[1], c[2], 0.8, 0, 0, Math.PI * 2);
        skyCtx.fill();
      });
    }
    skyMap.needsUpdate = true;
  }
  paintSky(0);

  // River rail, plaza pavers, and parked cars along the near curb.
  for (let i = -18; i <= 18; i += 1) {
    box(lit, "#8d949e", 0.08, 0.7, 0.08, i * 2.2, -0.35, -23.6);
    box(lit, "#8d949e", 0.08, 0.7, 0.08, i * 2.2, -0.35, -36.4);
  }
  box(lit, "#cfd6de", 80, 0.06, 0.08, 0, 0.02, -23.6);
  box(lit, "#cfd6de", 80, 0.06, 0.08, 0, 0.02, -36.4);
  for (let i = 0; i < 16; i += 1) {
    box(lit, i % 2 ? "#d9d0c2" : "#cfc6b6", 1.4, 0.04, 1.4, -10 + (i % 8) * 2.6, -0.8, 16 + Math.floor(i / 8) * 2.2);
  }
  [[-28, 20], [28, 20], [-28, -18], [30, -8]].forEach((p, i) => {
    box(lit, i % 2 ? "#1d3557" : "#c4554a", 1.7, 0.55, 3.4, p[0], -0.5, p[1]);
    box(lit, "#243044", 1.4, 0.35, 1.5, p[0], -0.1, p[1] - 0.2);
  });

  merge(lit, litMaterial(), group);
  merge(glow, glowMaterial(), group);

  let shown = 32;
  let walkers = 24;
  let nightK = 0;
  let lodFar = true;

  function setNight(amount) {
    const k = amount === true ? 1 : amount === false ? 0 : amount;
    nightK = k;
    bmat.emissiveIntensity = 0.12 + k * 1.35;
    carMat.emissiveIntensity = 0.05 + k * 0.35;
    lamps.material.emissiveIntensity = 0.04 + k * 1.5;
    river.material.color.set(k > 0.5 ? 0x16364a : 0x3d7ea8);
    river.material.emissiveIntensity = 0.2 + k * 0.45;
    sunMesh.visible = k < 0.72;
    moonMesh.visible = k > 0.28;
    stars.material.opacity = Math.max(0, (k - 0.35) / 0.65);
    glowRing.material.opacity = k * 0.16;
    sunMesh.position.set(-55 + k * 90, 48 - k * 30, -20);
    moonMesh.position.set(40 - k * 20, 18 + k * 28, -28);
    paintSky(k);
    if (scene.fog) {
      scene.fog.near = shown < 20 ? 48 : 70;
      scene.fog.far = shown < 20 ? 150 : 230;
    }
  }

  function setQuality(level) {
    const low = level === "low";
    shown = low ? 12 : 32;
    walkers = low ? 8 : 24;
    lodFar = !low;
    roofs.visible = !low;
    hvac.visible = !low;
    people.visible = true;
    heads.visible = true;
    buildings.count = low ? Math.min(48, blocks.length) : blocks.length;
    if (scene.fog) {
      scene.fog.near = low ? 48 : 70;
      scene.fog.far = low ? 150 : 230;
    }
  }

  function update(time) {
    for (let i = 0; i < 32; i += 1) {
      if (i >= shown) {
        dummy.position.set(0, -80, 0);
        dummy.scale.set(0.01, 0.01, 0.01);
        dummy.rotation.set(0, 0, 0);
      } else {
        const along = ((time * (5 + (i % 5)) + i * 13) % 180) - 90;
        const road = i % 4;
        const span = ((along + 40) % 80) - 40;
        const pos = road === 0 ? [span, 22] : road === 1 ? [span, -22] : road === 2 ? [22, span] : [-22, span];
        dummy.position.set(pos[0], -0.42, pos[1]);
        dummy.rotation.set(0, road < 2 ? 0 : Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
      }
      dummy.updateMatrix();
      cars.setMatrixAt(i, dummy.matrix);
      dummy.position.y += 0.42;
      dummy.updateMatrix();
      cabins.setMatrixAt(i, dummy.matrix);
      const head = i < shown && nightK > 0.35 ? 1 : 0.001;
      dummy.position.y = -0.28;
      dummy.scale.set(head, head, head);
      dummy.updateMatrix();
      headlights.setMatrixAt(i, dummy.matrix);
    }
    cars.instanceMatrix.needsUpdate = true;
    cabins.instanceMatrix.needsUpdate = true;
    headlights.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < 24; i += 1) {
      if (i >= walkers) {
        dummy.position.set(0, -80, 0);
        dummy.scale.set(0.01, 0.01, 0.01);
      } else {
        const lane = i % 2 ? 12.4 : -12.4;
        const along = ((time * (1.1 + (i % 4) * 0.15) + i * 7) % 70) - 35;
        dummy.position.set(i < 12 ? along : lane, -0.28, i < 12 ? lane : along);
        dummy.scale.set(1, 1, 1);
        dummy.rotation.set(0, 0, 0);
      }
      dummy.updateMatrix();
      people.setMatrixAt(i, dummy.matrix);
      dummy.position.y += 0.55;
      dummy.updateMatrix();
      heads.setMatrixAt(i, dummy.matrix);
    }
    people.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;

    boats.forEach((boat, i) => {
      boat.position.x = -40 + ((time * (2.2 + i * 0.4) + i * 24) % 90);
      boat.position.y = -0.42 + Math.sin(time * 1.5 + i) * 0.05;
      boat.rotation.y = Math.sin(time * 0.3 + i) * 0.08;
    });

    signals.forEach((sig) => {
      const on = Math.sin(time * 0.7 + sig.phase) > 0;
      sig.lamp.material.color.set(on ? 0x3ddc6a : 0xff5a4a);
    });

    river.position.y = -0.7 + Math.sin(time * 1.4) * 0.03;
    void lodFar;
  }

  return { setNight: setNight, setQuality: setQuality, update: update, group: group, water: riverMat };
}
