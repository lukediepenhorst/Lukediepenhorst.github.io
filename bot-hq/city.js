import * as THREE from "three";

/*
  City under and around Diepenhorst Tower. Instanced buildings, cars, trees,
  and lamps. The southeast camera corridor stays empty so a tower cannot
  sit in the lens.
*/

export function buildCity(scene) {
  const group = new THREE.Group();
  group.name = "city";
  scene.add(group);

  const streetCanvas = document.createElement("canvas");
  streetCanvas.width = 512;
  streetCanvas.height = 512;
  const g = streetCanvas.getContext("2d");
  g.fillStyle = "#3a424c";
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#2a3138";
  for (let i = 0; i < 8; i += 1) {
    g.fillRect(i * 64, 0, 46, 512);
    g.fillRect(0, i * 64, 512, 46);
  }
  g.strokeStyle = "#f4f1ea";
  g.setLineDash([8, 8]);
  g.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    g.beginPath();
    g.moveTo(i * 64 + 23, 0);
    g.lineTo(i * 64 + 23, 512);
    g.moveTo(0, i * 64 + 23);
    g.lineTo(512, i * 64 + 23);
    g.stroke();
  }
  g.setLineDash([]);
  g.fillStyle = "#d8d2c4";
  for (let i = 0; i < 8; i += 1) {
    for (let k = 0; k < 4; k += 1) {
      g.fillRect(i * 64 + 4, 46 + k * 6, 10, 3);
      g.fillRect(46 + k * 6, i * 64 + 4, 3, 10);
    }
  }
  const streetMap = new THREE.CanvasTexture(streetCanvas);
  streetMap.colorSpace = THREE.SRGBColorSpace;
  streetMap.wrapS = THREE.RepeatWrapping;
  streetMap.wrapT = THREE.RepeatWrapping;
  streetMap.repeat.set(10, 10);
  const street = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 420),
    new THREE.MeshLambertMaterial({ map: streetMap, color: 0x9aa3ad })
  );
  street.rotation.x = -Math.PI / 2;
  street.position.y = -0.9;
  streetMap.repeat.set(4, 4);
  street.raycast = function () {};
  group.add(street);

  const riverMat = new THREE.MeshStandardMaterial({
    color: 0x3d7ea8,
    metalness: 0.72,
    roughness: 0.16,
    emissive: 0x0c3048,
    emissiveIntensity: 0.25,
  });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(150, 14), riverMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -0.72, -30);
  river.raycast = function () {};
  group.add(river);
  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.45, 16),
    new THREE.MeshLambertMaterial({ color: 0xc4b49a })
  );
  bridge.position.set(0, -0.35, -30);
  bridge.raycast = function () {};
  group.add(bridge);

  const towerTex = document.createElement("canvas");
  towerTex.width = 32;
  towerTex.height = 64;
  const tg = towerTex.getContext("2d");
  tg.fillStyle = "#243044";
  tg.fillRect(0, 0, 32, 64);
  tg.fillStyle = "#f6e2b0";
  for (let y = 4; y < 60; y += 8) {
    for (let x = 3; x < 30; x += 7) tg.fillRect(x, y, 3, 4);
  }
  const map = new THREE.CanvasTexture(towerTex);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const bmat = new THREE.MeshLambertMaterial({
    color: 0xb7c3cf,
    map: map,
    emissive: 0xffe6bf,
    emissiveMap: map,
    emissiveIntensity: 0.15,
  });
  const dummy = new THREE.Object3D();
  const count = 90;
  const buildings = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bmat, count);
  buildings.raycast = function () {};
  let n = 0;
  for (let i = -7; i <= 7 && n < count; i += 1) {
    for (let j = -7; j <= 7 && n < count; j += 1) {
      const x = i * 26;
      const z = j * 26;
      if (Math.abs(x) < 24 && Math.abs(z) < 24) continue;
      if (x > 12 && z > 16 && x < 48 && z < 52) continue;
      const h = 10 + ((Math.abs(i * 5 + j * 3) + n) % 26);
      dummy.position.set(x, -0.9 + h / 2, z);
      dummy.scale.set(7 + (n % 5), h, 7 + ((n + 2) % 6));
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      buildings.setMatrixAt(n, dummy.matrix);
      n += 1;
    }
  }
  buildings.count = n;
  group.add(buildings);

  const tallSpots = [
    [-34, -6, 8, 7, 62], [-42, 14, 7, 6, 48], [6, -38, 9, 7, 66],
    [-6, -42, 6, 8, 52], [40, -16, 7, 6, 44], [-30, 28, 6, 6, 42],
    [16, -30, 5, 6, 38], [-18, 36, 8, 5, 50], [32, 28, 6, 7, 40], [-48, -20, 8, 8, 36],
  ];
  const tall = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bmat, tallSpots.length);
  tall.raycast = function () {};
  tallSpots.forEach((spec, i) => {
    dummy.position.set(spec[0], -0.9 + spec[4] / 2, spec[1]);
    dummy.scale.set(spec[2], spec[4], spec[3]);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    tall.setMatrixAt(i, dummy.matrix);
  });
  group.add(tall);

  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 8;
  skyCanvas.height = 256;
  const skyCtx = skyCanvas.getContext("2d");
  const skyMap = new THREE.CanvasTexture(skyCanvas);
  skyMap.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(168, 20, 12),
    new THREE.MeshBasicMaterial({ map: skyMap, side: THREE.BackSide, depthWrite: false, fog: false })
  );
  sky.position.y = 8;
  sky.raycast = function () {};
  group.add(sky);
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(5, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false })
  );
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xe7eef8, fog: false })
  );
  sunMesh.position.set(-55, 42, -20);
  moonMesh.position.set(48, 36, -28);
  const starPositions = new Float32Array(180 * 3);
  for (let i = 0; i < 180; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const b = 0.3 + Math.random() * 1.1;
    const r = 140;
    starPositions[i * 3] = Math.cos(a) * Math.cos(b) * r;
    starPositions[i * 3 + 1] = 20 + Math.abs(Math.sin(b)) * 80;
    starPositions[i * 3 + 2] = Math.sin(a) * Math.cos(b) * r;
  }
  const stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(starPositions, 3)),
    new THREE.PointsMaterial({ color: 0xfff8ea, size: 1.4, sizeAttenuation: true, fog: false })
  );
  sunMesh.raycast = moonMesh.raycast = stars.raycast = function () {};
  group.add(sunMesh, moonMesh, stars);
  function paintSky(k) {
    const gdt = skyCtx.createLinearGradient(0, 0, 0, 256);
    gdt.addColorStop(0, k > 0.55 ? "#070b16" : k > 0.25 ? "#24365c" : "#7eb6e0");
    gdt.addColorStop(0.55, k > 0.55 ? "#10182a" : k > 0.25 ? "#e07a4a" : "#c5dff3");
    gdt.addColorStop(1, k > 0.55 ? "#141c2e" : k > 0.25 ? "#f0b27a" : "#d5e6f2");
    skyCtx.fillStyle = gdt;
    skyCtx.fillRect(0, 0, 8, 256);
    if (k < 0.75) {
      skyCtx.fillStyle = "rgba(255,255,255,0.55)";
      [[2, 40, 2], [5, 70, 1.4], [1, 110, 1.8], [6, 90, 1.2]].forEach((c) => {
        skyCtx.beginPath();
        skyCtx.ellipse(c[0], c[1], c[2], 0.7, 0, 0, Math.PI * 2);
        skyCtx.fill();
      });
    }
    skyMap.needsUpdate = true;
  }
  paintSky(0);

  [[-28, 8], [28, -6], [-30, -8], [8, 26], [-8, -26]].forEach((p) => {
    const park = new THREE.Mesh(new THREE.PlaneGeometry(22, 16), new THREE.MeshLambertMaterial({ color: 0x3d7a45 }));
    park.rotation.x = -Math.PI / 2;
    park.position.set(p[0], -0.82, p[1]);
    park.raycast = function () {};
    group.add(park);
  });

  const lamps = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.25, 4.2, 0.25),
    new THREE.MeshLambertMaterial({ color: 0x2a3138, emissive: 0xffe6bf, emissiveIntensity: 0.05 }),
    36
  );
  lamps.raycast = function () {};
  for (let i = 0; i < 36; i += 1) {
    const along = -80 + (i % 12) * 14;
    const side = (Math.floor(i / 12) - 1) * 18;
    dummy.position.set(i % 2 ? along : side, -0.15, i % 2 ? side : along);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    lamps.setMatrixAt(i, dummy.matrix);
  }
  group.add(lamps);

  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(1.2, 3.2, 6), new THREE.MeshLambertMaterial({ color: 0x3d7a45 }), 40);
  trees.raycast = function () {};
  for (let i = 0; i < 40; i += 1) {
    const a = (i / 40) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 16.5, -0.15, Math.sin(a) * 16.5);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    trees.setMatrixAt(i, dummy.matrix);
  }
  group.add(trees);

  const carMat = new THREE.MeshLambertMaterial({ color: 0xd8dde4, emissive: 0xfff1c9, emissiveIntensity: 0.05 });
  const cars = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.9, 4.4), carMat, 24);
  const headlights = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), 24);
  cars.raycast = function () {};
  headlights.raycast = function () {};
  group.add(cars, headlights);
  [[22, 22], [-22, 22], [22, -22], [-22, -22]].forEach((p) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.2, 6), new THREE.MeshLambertMaterial({ color: 0x2a3138 }));
    pole.position.set(p[0], 1.2, p[1]);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.7, 0.28), new THREE.MeshBasicMaterial({ color: 0x3ddc6a }));
    lamp.position.set(p[0], 3.2, p[1]);
    pole.raycast = lamp.raycast = function () {};
    group.add(pole, lamp);
  });
  let shown = 24;
  let nightK = 0;

  function setNight(amount) {
    const k = amount === true ? 1 : amount === false ? 0 : amount;
    nightK = k;
    bmat.emissiveIntensity = 0.12 + k * 1.3;
    carMat.emissiveIntensity = 0.05 + k * 0.35;
    lamps.material.emissiveIntensity = 0.04 + k * 1.4;
    river.material.color.set(k > 0.5 ? 0x16364a : 0x3d7ea8);
    sunMesh.visible = k < 0.72;
    moonMesh.visible = k > 0.28;
    stars.material.opacity = Math.max(0, (k - 0.35) / 0.65);
    stars.material.transparent = true;
    sunMesh.position.set(-55 + k * 90, 48 - k * 30, -20);
    moonMesh.position.set(40 - k * 20, 18 + k * 28, -28);
    paintSky(k);
    if (scene.fog) {
      scene.fog.near = shown < 24 ? 42 : 58;
      scene.fog.far = shown < 24 ? 130 : 188;
    }
  }
  function setQuality(level) {
    shown = level === "low" ? 10 : 24;
    if (scene.fog) {
      scene.fog.near = level === "low" ? 42 : 58;
      scene.fog.far = level === "low" ? 130 : 188;
    }
  }
  function update(time) {
    for (let i = 0; i < 24; i += 1) {
      const lane = (i % 4) - 1.5;
      const along = ((time * (4 + (i % 5)) + i * 17) % 160) - 80;
      const horizontal = i % 2 === 0;
      if (i >= shown) {
        dummy.position.set(0, -80, 0);
        dummy.scale.set(0.01, 0.01, 0.01);
        dummy.rotation.set(0, 0, 0);
      } else {
        const road = i % 4;
        const span = ((along + 40) % 80) - 40;
        const pos = road === 0 ? [span, 22]
          : road === 1 ? [span, -22]
            : road === 2 ? [22, span]
              : [-22, span];
        dummy.position.set(pos[0], -0.28, pos[1]);
        dummy.rotation.set(0, road < 2 ? 0 : Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
      }
      dummy.updateMatrix();
      cars.setMatrixAt(i, dummy.matrix);
      const head = i < shown && nightK > 0.35 ? 1 : 0.001;
      dummy.position.y += 0.15;
      if (horizontal) dummy.position.z += lane >= 0 ? 1.6 : -1.6;
      else dummy.position.x += lane >= 0 ? 1.6 : -1.6;
      dummy.scale.set(head, head, head);
      dummy.updateMatrix();
      headlights.setMatrixAt(i, dummy.matrix);
    }
    cars.instanceMatrix.needsUpdate = true;
    headlights.instanceMatrix.needsUpdate = true;
    river.position.y = -0.72 + Math.sin(time * 1.4) * 0.035;
  }
  return { setNight: setNight, setQuality: setQuality, update: update, group: group, water: riverMat };
}
