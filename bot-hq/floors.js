import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { BRAND } from "./brand.js";
import { addDistrict } from "./districts.js";

/*
  Floors other than 42. Only the active interior is visible.

  41  sales floor: call desks, a pipeline screen, a deal bell, a client lounge.
  43  innovation lab: benches, a 3D printer, a robot arm, racks, a holo table.
  44  penthouse: Luke's desk, a terrace lounge, and a helipad.
*/

const BOT_R = 0.18;
let calmMotion = false;

function paint(geo, color) {
  const c = new THREE.Color(color);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 1) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return geo;
}

function box(list, color, w, h, d, x, y, z) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  paint(g, color);
  list.push(g);
}

function cyl(list, color, rTop, rBot, h, x, y, z, seg) {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg || 8);
  g.translate(x, y, z);
  paint(g, color);
  list.push(g);
}

function sphere(list, color, r, x, y, z) {
  const g = new THREE.SphereGeometry(r, 8, 6);
  g.translate(x, y, z);
  paint(g, color);
  list.push(g);
}

function merge(list, material, parent) {
  if (!list.length) return null;
  const geo = mergeGeometries(list, false);
  list.forEach((g) => g.dispose());
  const mesh = new THREE.Mesh(geo, material);
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  mesh.receiveShadow = true;
  mesh.raycast = function () {};
  parent.add(mesh);
  return mesh;
}

function elevatorButtons(parent, z) {
  const buttons = [];
  [44, 43, 42, 41, 0].forEach((level, i) => {
    const button = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.2, 0.04),
      new THREE.MeshBasicMaterial({ color: level === 42 ? 0xffb15a : 0x24303c })
    );
    button.position.set(-0.42, 1.72 - i * 0.26, z);
    button.userData.floor = level;
    parent.add(button);
    buttons.push(button);
  });
  return buttons;
}

function shell(lit, glow, blocks, accent, wall, floorColor) {
  function block(x0, z0, x1, z1) {
    blocks.push({
      x0: Math.min(x0, x1),
      z0: Math.min(z0, z1),
      x1: Math.max(x0, x1),
      z1: Math.max(z0, z1),
    });
  }
  box(lit, floorColor, 20.2, 0.1, 21.2, 0, 0.02, 2.5);
  block(-10, -8.1, 10, -7.82);
  block(-10.15, -8, -9.82, 13);
  block(9.82, -8, 10.15, 13);
  block(-10, 12.85, 10, 13.15);
  block(-10, 7.85, -3.5, 8.15);
  block(-1.5, 7.85, 10, 8.15);
  box(lit, wall, 20, 2.45, 0.14, 0, 1.22, -8);
  box(lit, wall, 0.14, 2.45, 21, -10, 1.22, 2.5);
  box(lit, wall, 0.14, 2.45, 21, 10, 1.22, 2.5);
  box(lit, wall, 6.4, 2.3, 0.12, -6.75, 1.15, 8);
  box(lit, wall, 11.2, 2.3, 0.12, 4.3, 1.15, 8);
  box(glow, accent, 16, 0.035, 0.04, 0, 2.36, -7.85);
  box(glow, accent, 16, 0.03, 0.03, 0, 0.1, -7.75);
  box(glow, "#ffb15a", 8, 0.03, 0.03, -2, 2.34, 7.9);
  return block;
}

function panesFor(panes) {
  function pane(w, h, x, y, z, rot) {
    const g = new THREE.PlaneGeometry(w, h);
    if (rot) g.rotateY(rot);
    g.translate(x, y, z);
    panes.push(g);
  }
  pane(19.4, 2.15, 0, 1.2, -7.9, 0);
  pane(19.4, 2.15, 0, 1.2, 12.9, 0);
  pane(20.4, 2.15, -9.9, 1.2, 2.4, Math.PI / 2);
  pane(20.4, 2.15, 9.9, 1.2, 2.4, Math.PI / 2);
}

function screenMesh(draw) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.7), mat);
  mesh.raycast = function () {};
  return { canvas: canvas, ctx: ctx, tex: tex, mat: mat, mesh: mesh, draw: draw };
}

function drawPipeline(ctx, time) {
  const w = 512;
  const h = 288;
  ctx.fillStyle = "#101820";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#3ddecb";
  ctx.fillRect(0, 0, w, 8);
  ctx.fillStyle = "#f7f1e8";
  ctx.font = "700 28px sans-serif";
  ctx.fillText("PIPELINE", 20, 48);
  const stages = ["Lead", "Call", "Demo", "Close"];
  stages.forEach((name, i) => {
    const wobble = 0.45 + 0.4 * Math.sin(time * 0.8 + i);
    const bh = 40 + wobble * 140;
    ctx.fillStyle = i % 2 ? "#ffb15a" : "#3ddecb";
    ctx.fillRect(36 + i * 110, 230 - bh, 70, bh);
    ctx.fillStyle = "#d5dde6";
    ctx.font = "600 16px sans-serif";
    ctx.fillText(name, 40 + i * 110, 258);
  });
}

function drawHolo(ctx, time) {
  const w = 512;
  const h = 288;
  ctx.fillStyle = "#071018";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#7ee0ff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(160, 150, 70, 0, Math.PI * 2);
  ctx.stroke();
  const a = time * 1.4;
  ctx.beginPath();
  ctx.moveTo(160, 150);
  ctx.lineTo(160 + Math.cos(a) * 66, 150 + Math.sin(a) * 66);
  ctx.stroke();
  ctx.fillStyle = "#ffb15a";
  ctx.font = "700 26px sans-serif";
  ctx.fillText("LAB 43", 280, 70);
  ctx.fillStyle = "#9ad7e4";
  ctx.font = "500 18px sans-serif";
  ctx.fillText("prototype  ·  live", 280, 110);
  for (let i = 0; i < 5; i += 1) {
    const y = 150 + i * 22;
    ctx.fillStyle = i % 2 ? "#3ddecb" : "#ffb15a";
    ctx.fillRect(280, y, 40 + ((i * 37 + time * 20) % 140), 10);
  }
}

function buildKind(kind) {
  const group = new THREE.Group();
  group.name = "floor-" + kind;
  group.visible = false;
  const lit = [];
  const glow = [];
  const panes = [];
  const blocks = [];
  const sales = kind === "sales";
  const lab = kind === "lab";
  const lobby = kind === "lobby";
  const accent = sales ? "#3ddecb" : lab ? "#7ee0ff" : "#ffb15a";
  const wall = lobby ? "#f7f1e8" : sales ? "#e7eef5" : lab ? "#f3f6f4" : "#f7f1e8";
  const floorColor = lobby ? "#5c3b2a" : sales ? "#243246" : lab ? "#d9d3c6" : "#c4b49a";
  const block = shell(lit, glow, blocks, accent, wall, floorColor);
  panesFor(panes);

  let live = null;
  let arm = null;
  let crowd = null;
  let crowdHead = null;
  let drone = null;
  const blink = [];

  let door = null;
  const directory = [];
  if (lobby) {
    box(lit, "#f7f3ea", 16, 0.05, 8, 0, 0.1, 4);
    box(lit, "#3e281c", 2.4, 0.9, 0.7, -1.6, 0.5, 6.2);
    box(glow, "#ffb15a", 2.2, 0.03, 0.04, -1.6, 0.96, 6.5);
    block(-2.9, 5.8, -0.3, 6.6);
    box(lit, "#1c1612", 4.2, 1.3, 0.08, -1.2, 1.7, -7.75);
    box(glow, "#ffb15a", 3.8, 0.06, 0.02, -1.2, 2.2, -7.7);
    // Directory board. Each row is a button that calls the elevator.
    [[0, "G  Lobby"], [41, "41  Sales"], [42, "42  HQ"], [43, "43  Lab"], [44, "PH  Penthouse"]].forEach((row, i) => {
      const button = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.22, 0.05),
        new THREE.MeshBasicMaterial({ color: i === 2 ? 0xffb15a : 0x2a241c })
      );
      button.position.set(5.6, 1.85 - i * 0.28, -7.72);
      button.userData.floor = row[0];
      group.add(button);
      directory.push(button);
    });
    box(lit, "#1c1612", 2.6, 1.7, 0.08, 5.6, 1.35, -7.82);
    // Revolving door: four glass wings on a hub.
    door = new THREE.Group();
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xd5eef8, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    for (let i = 0; i < 4; i += 1) {
      const wing = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), wingMat);
      wing.position.x = 0.55;
      wing.rotation.y = (i / 4) * Math.PI * 2;
      door.add(wing);
    }
    door.position.set(0.2, 1.1, 11.4);
    group.add(door);
    cyl(lit, "#8d8a84", 0.12, 0.12, 2.2, 0.2, 1.1, 11.4, 8);
    box(lit, "#2f6f4e", 0.45, 0.5, 0.45, -7.2, 0.35, 4.2);
    box(lit, "#2f6f4e", 0.4, 0.45, 0.4, 7.4, 0.32, 3.2);
    box(lit, "#c4554a", 1.6, 0.32, 0.6, 3.2, 0.28, 8.8);
    block(2.3, 8.45, 4.1, 9.15);
    box(lit, "#e7d3b4", 6, 0.02, 3.2, 0.4, 0.08, 2.2);
    [-6.2, -4.4, 4.6, 6.4].forEach((x) => {
      box(lit, "#2c313a", 0.46, 0.08, 0.46, x, 0.42, 1.4);
      box(lit, "#8d5a3a", 0.08, 0.36, 0.08, x, 0.2, 1.4);
    });
    box(lit, "#1c1612", 2.4, 1.15, 0.06, -6.5, 1.4, 0.2);
    box(glow, "#3ddecb", 2.1, 0.03, 0.02, -6.5, 1.95, 0.24);
    box(lit, "#5c3b2a", 1.2, 0.7, 0.4, 6.8, 0.4, 6.4);
    block(6.2, 6.15, 7.4, 6.7);
  } else if (sales) {
    box(lit, "#f6f1e8", 14.8, 0.04, 5, -2.4, 0.1, 10.55);
    // Client lounge.
    box(lit, "#e15b4a", 0.75, 0.34, 2.6, -8.45, 0.3, 2.4);
    box(lit, "#9a3a32", 0.16, 0.46, 2.6, -8.8, 0.5, 2.4);
    box(lit, "#e7d3b4", 1.1, 0.06, 0.55, -7.3, 0.34, 2.4);
    box(lit, "#2f6f4e", 0.4, 0.55, 0.4, -8.6, 0.4, 5.3);
    block(-9.05, 1.05, -8.05, 3.75);
    block(-7.9, 2.1, -6.7, 2.75);
    // Pitch table.
    box(lit, "#15202c", 3.4, 0.08, 1.15, 0.2, 0.76, -5.2);
    box(glow, accent, 2.8, 0.02, 0.06, 0.2, 0.82, -5.2);
    block(-1.6, -5.85, 2.0, -4.55);
    // Call desks with dual bezels.
    [-5.4, -2.4, 0.8, 4.2].forEach((x) => {
      box(lit, "#1c2836", 1.25, 0.06, 0.62, x, 0.74, 3.35);
      box(glow, accent, 1.1, 0.018, 0.02, x, 0.78, 3.64);
      box(lit, "#10161e", 0.4, 0.3, 0.04, x - 0.24, 1.08, 3.08);
      box(lit, "#10161e", 0.4, 0.3, 0.04, x + 0.24, 1.08, 3.08);
      box(lit, "#3a4654", 0.36, 0.08, 0.36, x, 0.46, 4.15);
      block(x - 0.68, 3.0, x + 0.68, 3.72);
    });
    // Deal bell on the reception plinth.
    cyl(lit, "#c9a227", 0.16, 0.18, 0.08, 2.4, 1.02, 10.5, 10);
    cyl(lit, "#8a6a12", 0.06, 0.06, 0.12, 2.4, 0.9, 10.5, 8);
    box(lit, "#f4efe6", 1.5, 0.86, 0.5, 2.3, 0.48, 10.55);
    block(1.5, 10.25, 3.15, 10.9);
    live = screenMesh(drawPipeline);
    live.mesh.position.set(-1.2, 1.45, -7.72);
    group.add(live.mesh);
    box(lit, "#10161e", 3.4, 1.9, 0.06, -1.2, 1.45, -7.84);
  } else if (lab) {
    box(lit, "#f7f4ee", 14.8, 0.04, 5, -2.4, 0.1, 10.55);
    [-6.2, -3.2, -0.2].forEach((x) => {
      box(lit, "#f7f4ee", 1.7, 0.08, 0.7, x, 0.8, 2.2);
      box(glow, "#7ee0ff", 1.4, 0.02, 0.08, x, 0.86, 2.2);
      box(lit, "#1c2430", 0.46, 0.3, 0.04, x, 1.12, 1.9);
      block(x - 0.9, 1.8, x + 0.9, 2.6);
    });
    // 3D printer.
    box(lit, "#2c3440", 0.7, 0.7, 0.55, 3.4, 0.5, 2.3);
    box(glow, "#ffb15a", 0.4, 0.04, 0.4, 3.4, 0.88, 2.3);
    box(lit, "#10161e", 0.08, 0.45, 0.08, 3.4, 1.15, 2.3);
    block(3.0, 1.95, 3.85, 2.7);
    // Server racks.
    [8.2, 8.2].forEach((x, i) => {
      const z = -1.2 + i * 1.5;
      box(lit, "#1a222c", 0.55, 1.5, 0.4, x, 0.8, z);
      for (let n = 0; n < 4; n += 1) blink.push({ x: x - 0.1, y: 0.4 + n * 0.28, z: z + 0.22 });
    });
    box(lit, "#1a222c", 0.55, 1.5, 0.4, 8.2, 0.8, 0.5);
    for (let n = 0; n < 4; n += 1) blink.push({ x: 8.1, y: 0.4 + n * 0.28, z: 0.72 });
    block(7.85, -1.5, 8.55, 0.8);
    // Holo table and whiteboard wall.
    box(lit, "#102028", 2.2, 0.1, 1.1, 6.2, 0.72, -4.7);
    box(glow, "#7ee0ff", 1.5, 0.03, 0.7, 6.2, 0.8, -4.7);
    block(5.0, -5.35, 7.4, -4.05);
    box(lit, "#f7f7f2", 2.6, 1.3, 0.08, 2.2, 1.4, -7.8);
    box(glow, accent, 2.2, 0.03, 0.02, 2.2, 2.1, -7.74);
    live = screenMesh(drawHolo);
    live.mesh.position.set(6.2, 1.15, -4.1);
    live.mesh.rotation.x = -0.9;
    group.add(live.mesh);
    // Robot arm, three pieces so the forearm can swing.
    arm = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 8), new THREE.MeshLambertMaterial({ color: 0x2a3340 }));
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 0.1), new THREE.MeshLambertMaterial({ color: 0xffb15a }));
    upper.position.y = 0.4;
    const fore = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.08), new THREE.MeshLambertMaterial({ color: 0x7ee0ff }));
    fore.position.set(0.15, 0.7, 0);
    arm.add(base, upper, fore);
    arm.position.set(5.4, 0.86, 2.4);
    group.add(arm);
    block(5.1, 2.1, 5.8, 2.75);
  } else {
    // Penthouse. Open terrace, stone floor, glass rail already in the shell.
    box(lit, "#f7f3ea", 18, 0.04, 18, 0, 0.08, 2);
    box(lit, "#1d3557", 2.4, 0.08, 1.05, -1.2, 0.78, -4.6);
    box(glow, "#ffb15a", 2.1, 0.02, 0.04, -1.2, 0.84, -4.1);
    box(lit, "#10161e", 0.7, 0.4, 0.04, -1.2, 1.15, -4.95);
    block(-2.5, -5.2, 0.1, -4.0);
    // Lounge.
    box(lit, "#c4554a", 2.2, 0.32, 0.7, 4.2, 0.28, 1.2);
    box(lit, "#8d3a32", 2.2, 0.4, 0.14, 4.2, 0.5, 1.5);
    box(lit, "#e7d3b4", 0.9, 0.06, 0.5, 4.2, 0.34, 0.3);
    block(3.0, 0.85, 5.4, 1.6);
    // Helipad.
    cyl(lit, "#2a3138", 2.1, 2.1, 0.04, 5.6, 0.08, 6.2, 20);
    cyl(glow, "#ffb15a", 1.55, 1.55, 0.02, 5.6, 0.11, 6.2, 20);
    box(lit, "#f4efe6", 0.7, 0.04, 0.15, 5.6, 0.12, 6.2);
    // Planters along the terrace.
    box(lit, "#2f6f4e", 0.45, 0.4, 0.45, -8.2, 0.3, 5.2);
    box(lit, "#3d7a32", 0.55, 0.35, 0.55, 8.3, 0.28, -2.2);
    box(lit, "#6b4a32", 0.5, 0.7, 0.5, -6.5, 0.4, 10.4);
    box(lit, "#1c1612", 2.2, 0.9, 0.08, -6.4, 1.5, -7.75);
    box(glow, "#ffb15a", 1.8, 0.04, 0.02, -6.4, 1.9, -7.7);
  }

  if (lobby) furnishLobby();
  else if (sales) furnishSales();
  else if (lab) furnishLab();
  else furnishPent();
  dressFloor();
  addDistrict(kind, lit, glow);

  function dressFloor() {
    // Perimeter lights and plants. Kept off the spawn aisle (x near 0, z 4 to 9).
    for (let i = 0; i < 20; i += 1) {
      const x = -8.4 + (i % 10) * 1.85;
      const z = i < 10 ? -6.9 : 10.8;
      if (Math.abs(x) < 1.8 && z > 8) continue;
      sphere(lit, i % 2 ? "#2f6f4e" : "#3d8a52", 0.32, x, 0.62, z);
      sphere(lit, "#1d4d32", 0.18, x + 0.12, 0.78, z);
      cyl(lit, "#6b4a32", 0.1, 0.12, 0.22, x, 0.12, z, 8);
      sphere(glow, accent, 0.07, x, 2.15, z > 0 ? 7.2 : -5.8);
    }
    for (let i = 0; i < 16; i += 1) {
      sphere(glow, accent, 0.06, -7.2 + i * 0.95, 2.28, i % 2 ? 1.2 : -2.4);
    }
    if (lobby) {
      cyl(lit, "#d5dde6", 1.1, 1.1, 0.22, 3.6, 0.28, -4.4, 16);
      cyl(glow, "#7eb8d4", 0.72, 0.72, 0.06, 3.6, 0.42, -4.4, 16);
      sphere(lit, "#e7f6ff", 0.22, 3.6, 0.7, -4.4);
      box(lit, "#1c1612", 2.2, 0.9, 0.08, -9.7, 1.6, 2);
      box(glow, "#ffb15a", 1.8, 0.08, 0.02, -9.64, 1.85, 2);
      [-7.2, -5.4, 7.2, 8.4].forEach((x) => {
        cyl(lit, "#f4efe6", 0.16, 0.16, 1.6, x, 0.8, 7.4, 8);
        box(glow, "#fff1c9", 0.28, 0.08, 0.28, x, 1.65, 7.4);
      });
    } else if (sales) {
      for (let i = 0; i < 12; i += 1) {
        const x = -6 + (i % 6) * 1.5;
        const z = i < 6 ? 6.6 : 7.5;
        box(lit, "#10161e", 0.7, 0.42, 0.05, x, 1.15, z);
        box(glow, accent, 0.58, 0.3, 0.02, x, 1.15, z + 0.04);
        cyl(lit, "#1c2430", 0.16, 0.16, 0.55, x, 0.35, z + 0.45, 8);
      }
      box(lit, "#15202c", 3.2, 1.4, 0.08, 8.6, 1.3, 2);
      for (let i = 0; i < 8; i += 1) box(glow, i % 2 ? "#ffb15a" : "#3ddecb", 0.35, 0.7 - i * 0.06, 0.04, 8.55, 0.7 + (i % 4) * 0.22, 2.1);
    } else if (lab) {
      for (let i = 0; i < 10; i += 1) {
        box(lit, "#2c3440", 0.55, 0.35, 0.4, -7.4 + (i % 5) * 1.1, 0.3, i < 5 ? 8.2 : 9.1);
        box(glow, "#7ee0ff", 0.28, 0.08, 0.28, -7.4 + (i % 5) * 1.1, 0.52, i < 5 ? 8.2 : 9.1);
        box(lit, i % 2 ? "#ffb15a" : "#c5d0dc", 0.06, 0.2, 0.06, -7.2 + i * 0.35, 0.55, 7.2);
      }
      box(lit, "#10161e", 3.4, 1.2, 0.06, -7.2, 1.45, 9.55);
      box(glow, "#7ee0ff", 3, 0.9, 0.02, -7.2, 1.45, 9.6);
    } else {
      // Juice and coffee. No alcohol.
      box(lit, "#5c3b2a", 2.6, 0.9, 0.7, 7.4, 0.5, 3.4);
      box(glow, "#fff1c9", 2.2, 0.06, 0.06, 7.4, 0.98, 3.75);
      box(lit, "#f7f3ea", 0.45, 0.55, 0.35, 6.6, 1.15, 3.4);
      sphere(lit, "#e07a3a", 0.12, 6.5, 1.35, 3.55);
      sphere(lit, "#f4efe6", 0.1, 6.75, 1.32, 3.3);
      sphere(lit, "#c4554a", 0.1, 6.4, 1.28, 3.35);
      [-0.7, 0, 0.7].forEach((dx) => cyl(lit, "#1c1612", 0.14, 0.14, 0.62, 7.4 + dx, 0.36, 2.55, 10));
      box(lit, "#1c1612", 1.4, 0.7, 0.06, 7.4, 1.5, 3.85);
      box(glow, "#ffb15a", 1.1, 0.4, 0.02, 7.4, 1.5, 3.9);
      block(6.2, 3.0, 8.6, 3.85);
    }
  }

  function chairAt(x, z, seat, back) {
    box(lit, seat, 0.46, 0.08, 0.46, x, 0.42, z);
    box(lit, back, 0.46, 0.42, 0.08, x, 0.68, z + 0.2);
    box(lit, "#2c313a", 0.06, 0.36, 0.06, x - 0.16, 0.18, z - 0.16);
    box(lit, "#2c313a", 0.06, 0.36, 0.06, x + 0.16, 0.18, z + 0.16);
  }
  function plantAt(x, z, scale) {
    const s = scale || 1;
    cyl(lit, "#6b4a32", 0.16 * s, 0.14 * s, 0.28 * s, x, 0.16 * s, z, 8);
    sphere(lit, "#2f6f4e", 0.28 * s, x, 0.42 * s, z);
    sphere(lit, "#3d8a52", 0.2 * s, x + 0.12 * s, 0.5 * s, z);
  }
  function books(x, z, shelves) {
    box(lit, "#5c3b2a", 1.5, 1.7, 0.28, x, 0.9, z);
    block(x - 0.8, z - 0.2, x + 0.8, z + 0.2);
    for (let shelf = 0; shelf < shelves; shelf += 1) {
      const y = 0.28 + shelf * 0.32;
      for (let b = 0; b < 8; b += 1) {
        const hue = b % 3 === 0 ? "#8d3a32" : b % 3 === 1 ? "#1d3557" : "#c4a574";
        box(lit, hue, 0.08, 0.22, 0.16, x - 0.58 + b * 0.16, y, z + 0.02);
      }
    }
  }
  function furnishLobby() {
    for (let x = -8.2; x <= 8.2; x += 1.15) {
      for (let z = -6.4; z <= 10.4; z += 1.15) {
        box(lit, ((Math.round(x + z) & 1) === 0) ? "#f4efe6" : "#d9d0c2", 1.05, 0.025, 1.05, x, 0.07, z);
      }
    }
    [-6.2, -2.1, 2.2, 6.3].forEach((x) => {
      cyl(lit, "#f7f3ea", 0.22, 0.28, 4.6, x, 2.3, -1.2, 10);
      cyl(lit, "#e7d3b4", 0.36, 0.36, 0.12, x, 4.55, -1.2, 10);
      box(glow, "#ffb15a", 0.5, 0.04, 0.5, x, 3.4, -1.2);
    });
    box(lit, "#f7f3ea", 14, 0.1, 2.4, -0.4, 2.7, -6.5);
    box(lit, "#c4a574", 14, 0.08, 0.08, -0.4, 2.85, -5.25);
    [-4.4, -1.5, 1.6].forEach((x) => {
      box(lit, "#2a241c", 1.05, 2.15, 0.08, x, 1.15, -7.68);
      box(glow, "#fff1c9", 0.08, 1.7, 0.02, x, 1.15, -7.62);
    });
    [-2.2, 2.2].forEach((x) => {
      box(lit, "#1c2430", 0.12, 1.05, 0.7, x, 0.58, 9.7);
      box(glow, "#7ee0ff", 0.04, 0.4, 0.04, x, 0.7, 10.05);
      block(x - 0.3, 9.3, x + 0.3, 10.1);
    });
    [[-5.2, 2.4], [-5.2, 4.4], [4.4, 2.6], [4.4, 4.6], [1.2, 3.4], [-1.4, 3.6]].forEach((p) => {
      chairAt(p[0], p[1], "#1d3557", "#16304f");
      block(p[0] - 0.3, p[1] - 0.3, p[0] + 0.3, p[1] + 0.3);
    });
    [[-5.2, 3.4], [4.4, 3.6]].forEach((p) => {
      cyl(lit, "#e7d3b4", 0.42, 0.42, 0.08, p[0], 0.4, p[1], 10);
      block(p[0] - 0.45, p[1] - 0.45, p[0] + 0.45, p[1] + 0.45);
    });
    for (let i = 0; i < 6; i += 1) cyl(lit, "#1c1612", 0.16, 0.14, 0.62, 5.4 + (i % 3) * 0.7, 0.36, 5.5 + Math.floor(i / 3) * 0.7, 8);
    box(lit, "#f7f3ea", 1.6, 0.9, 0.5, 6.4, 0.5, 4.6);
    box(glow, "#ffb15a", 0.4, 0.3, 0.08, 6.4, 1.05, 4.9);
    for (let i = 0; i < 5; i += 1) {
      box(lit, i % 2 ? "#1d3557" : "#c4554a", 1.3, 0.9, 0.06, -9.85, 1.3, -4 + i * 1.6);
      box(glow, "#fff1c9", 1.05, 0.7, 0.02, -9.8, 1.3, -4 + i * 1.6);
    }
    [[-8.4, -2], [-8.2, 8.2], [8.2, -2.4], [8.4, 8.4], [-3.2, 8.6], [3.4, -5.4], [0.2, 5.2], [-6.4, 6.2]].forEach((p, i) => {
      plantAt(p[0], p[1], i % 2 ? 1.15 : 0.85);
    });
    box(glow, "#ffb15a", 12, 0.04, 0.04, 0, 4.3, 2);
    const body = new THREE.InstancedMesh(new THREE.BoxGeometry(0.32, 0.7, 0.2), new THREE.MeshLambertMaterial({ color: 0x243044 }), 8);
    const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshLambertMaterial({ color: 0xe6c2a6 }), 8);
    body.raycast = function () {};
    head.raycast = function () {};
    group.add(body, head);
    crowd = body;
    crowdHead = head;
  }
  function furnishSales() {
    for (let c = 0; c < 8; c += 1) {
      for (let r = 0; r < 5; r += 1) {
        const x = -6.6 + c * 1.7;
        const z = -4.6 + r * 1.7;
        if (x > 5.2 && z < -1.2) continue;
        box(lit, "#1c2836", 1.2, 0.06, 0.62, x, 0.74, z);
        box(lit, "#10161e", 0.46, 0.32, 0.04, x - 0.24, 1.05, z - 0.24);
        box(lit, "#10161e", 0.46, 0.32, 0.04, x + 0.24, 1.05, z - 0.24);
        box(glow, accent, 0.38, 0.24, 0.02, x - 0.24, 1.05, z - 0.2);
        box(glow, accent, 0.38, 0.24, 0.02, x + 0.24, 1.05, z - 0.2);
        box(lit, "#2c313a", 0.4, 0.08, 0.4, x, 0.42, z + 0.55);
        box(lit, "#16304f", 0.38, 0.28, 0.06, x, 0.66, z + 0.72);
        box(lit, "#10161e", 0.16, 0.06, 0.1, x, 0.84, z + 0.78);
        block(x - 0.65, z - 0.36, x + 0.65, z + 0.36);
      }
    }
    for (let r = 0; r < 5; r += 1) box(lit, "#c5d0dc", 11.5, 0.55, 0.05, -1.2, 0.4, -5.05 + r * 1.7);
    [6.4, 7.7, 9].forEach((x) => {
      box(lit, "#1c2430", 0.08, 2.1, 0.9, x, 1.1, 9.4);
      box(lit, "#10161e", 0.7, 0.9, 0.7, x, 0.5, 9.4);
      box(glow, accent, 0.4, 0.3, 0.02, x, 1.15, 8.95);
      block(x - 0.45, 8.9, x + 0.45, 9.9);
    });
    box(lit, "#f4efe6", 2.4, 0.9, 0.6, -7.6, 0.5, 9.6);
    box(glow, "#ffb15a", 1.6, 0.04, 0.04, -7.6, 0.98, 9.9);
    [-8.6, -7.6, -6.6].forEach((x) => cyl(lit, "#c4554a", 0.16, 0.14, 0.6, x, 0.35, 8.7, 8));
    block(-8.9, 9.2, -6.3, 10);
    cyl(lit, "#e7d3b4", 0.9, 0.9, 0.08, -4.2, 0.42, 8.6, 12);
    [[-5.2, 8.6], [-3.2, 8.6], [-4.2, 7.6], [-4.2, 9.6]].forEach((p) => chairAt(p[0], p[1], "#1d3557", "#16304f"));
    const glass = new THREE.MeshBasicMaterial({ color: 0x9ad7e4, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
    [[2.6, 1.6, 7.4, 1.55, -4.6, 0], [2.6, 1.6, 7.4, 1.55, -2.2, 0], [2.4, 1.6, 6.15, 1.55, -3.4, 1], [2.4, 1.6, 8.65, 1.55, -3.4, 1]].forEach((spec) => {
      const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(spec[0], spec[1]), glass);
      if (spec[5]) wallMesh.rotation.y = Math.PI / 2;
      wallMesh.position.set(spec[2], spec[3], spec[4]);
      wallMesh.raycast = function () {};
      group.add(wallMesh);
    });
    box(lit, "#15202c", 1.6, 0.08, 0.7, 7.2, 0.74, -3.5);
    block(6.4, -4.8, 8.6, -2.4);
    for (let i = 0; i < 10; i += 1) plantAt(-8.6 + (i % 5) * 4.2, i < 5 ? -6.2 : 6.4, 0.7);
    box(glow, accent, 14, 0.035, 0.03, 0, 2.3, 1);
  }
  function furnishLab() {
    for (let c = 0; c < 4; c += 1) {
      for (let r = 0; r < 3; r += 1) {
        const x = -6.4 + c * 2.5;
        const z = -3.6 + r * 2.3;
        box(lit, "#f7f4ee", 1.8, 0.08, 0.7, x, 0.78, z);
        box(lit, "#8d8a84", 0.08, 0.7, 0.08, x - 0.7, 0.4, z - 0.25);
        box(lit, "#8d8a84", 0.08, 0.7, 0.08, x + 0.7, 0.4, z - 0.25);
        box(glow, "#7ee0ff", 1.4, 0.02, 0.06, x, 0.84, z);
        for (let t = 0; t < 4; t += 1) box(lit, t % 2 ? "#ffb15a" : "#2c313a", 0.08, 0.06, 0.28, x - 0.5 + t * 0.28, 0.88, z);
        box(lit, "#1c2430", 0.4, 0.22, 0.3, x + 0.45, 0.95, z - 0.1);
        block(x - 0.95, z - 0.45, x + 0.95, z + 0.45);
      }
    }
    [2.2, 3.6, 5, 6.4].forEach((x, i) => {
      box(lit, "#2c3440", 0.7, 0.55, 0.55, x, 0.4, 6.4);
      box(glow, i % 2 ? "#ffb15a" : "#7ee0ff", 0.4, 0.05, 0.4, x, 0.72, 6.4);
      box(lit, "#10161e", 0.08, 0.4, 0.08, x, 0.95, 6.4);
      block(x - 0.4, 6.05, x + 0.4, 6.8);
    });
    [-1.4, 0.2, 1.8, 3.4].forEach((z) => {
      box(lit, "#1a222c", 0.6, 1.7, 0.45, 8.55, 0.9, z);
      for (let n = 0; n < 5; n += 1) blink.push({ x: 8.22, y: 0.35 + n * 0.28, z: z + 0.2 });
    });
    const glass = new THREE.MeshBasicMaterial({ color: 0xc6f1ff, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
    const serverGlass = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.2), glass);
    serverGlass.rotation.y = Math.PI / 2;
    serverGlass.position.set(7.7, 1.2, 1);
    serverGlass.raycast = function () {};
    group.add(serverGlass);
    block(8.15, -1.8, 8.95, 3.8);
    [-6.2, -4.6, -3].forEach((x) => {
      box(lit, "#f7f7f2", 1.4, 1.1, 0.06, x, 1.4, -7.78);
      box(glow, "#10161e", 1.1, 0.02, 0.02, x, 1.7, -7.74);
      box(glow, "#10161e", 0.7, 0.02, 0.02, x, 1.35, -7.74);
    });
    box(lit, "#10161e", 2.4, 0.04, 2.4, 1.2, 0.08, 5.2);
    [0.3, 1.2, 2.1].forEach((x) => {
      cyl(lit, "#2c313a", 0.08, 0.08, 1.2, x, 0.7, 5.2, 8);
      sphere(lit, "#7ee0ff", 0.14, x, 1.35, 5.2);
    });
    for (let i = 0; i < 8; i += 1) {
      box(lit, "#8d8a84", 0.05, 1.6, 0.05, -8.6, 0.85, -6.2 + i * 0.4);
      box(lit, "#8d8a84", 0.05, 1.6, 0.05, -6.2, 0.85, -6.2 + i * 0.4);
    }
    box(lit, "#8d8a84", 2.6, 0.05, 0.05, -7.4, 1.6, -6.2);
    box(lit, "#8d8a84", 2.6, 0.05, 0.05, -7.4, 1.6, -3.4);
    block(-8.8, -6.4, -6, -3.2);
    drone = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.45), new THREE.MeshLambertMaterial({ color: 0xffb15a }));
    drone.position.set(-7.4, 1.1, -4.8);
    drone.raycast = function () {};
    group.add(drone);
    for (let i = 0; i < 8; i += 1) plantAt(-8 + (i % 4) * 4.5, i < 4 ? 7.4 : -6.6, 0.65);
    box(glow, "#7ee0ff", 12, 0.03, 0.03, -1, 2.28, 0.5);
  }
  function furnishPent() {
    box(lit, "#7eb8d4", 4.2, 0.08, 2.4, -6.2, 0.1, 6.4);
    box(glow, "#fff1c9", 4, 0.02, 2.2, -6.2, 0.16, 6.4);
    box(lit, "#e7d3b4", 0.5, 0.28, 1.2, -4.2, 0.2, 6.4);
    box(lit, "#e7d3b4", 0.5, 0.28, 1.2, -8.2, 0.2, 6.4);
    box(lit, "#6b2d3c", 5.4, 0.03, 3.4, -0.4, 0.09, 0.4);
    box(lit, "#1d3557", 2.6, 0.36, 0.8, -1.6, 0.28, -0.4);
    box(lit, "#16304f", 2.6, 0.4, 0.12, -1.6, 0.55, -0.75);
    box(lit, "#c4554a", 2.2, 0.32, 0.75, 1.5, 0.26, 0.8);
    box(lit, "#8d3a32", 2.2, 0.36, 0.12, 1.5, 0.5, 1.1);
    box(lit, "#e7d3b4", 1.2, 0.08, 0.6, 0, 0.32, 0.2);
    [[-3.2, 1.2], [2.8, -0.6]].forEach((p) => chairAt(p[0], p[1], "#5c3b2a", "#3e281c"));
    box(lit, "#2a241c", 2.4, 1.15, 0.35, 3.4, 0.7, -6.6);
    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 6; col += 1) {
        box(lit, (row + col) % 2 ? "#6b4a32" : "#8d6a4a", 0.32, 0.18, 0.22, 2.7 + col * 0.28, 0.2 + row * 0.2, -6.55);
      }
    }
    box(glow, "#ffb15a", 0.7, 0.35, 0.08, 3.4, 0.45, -6.4);
    block(2.2, -7.1, 4.6, -6.2);
    for (let i = 0; i < 8; i += 1) {
      box(lit, "#f7f3ea", 0.55, 0.7, 0.4, -9.4, 0.4, -5.5 + i * 0.85);
      box(lit, "#e7d3b4", 0.5, 0.4, 0.28, -9.35, 1.35, -5.5 + i * 0.85);
    }
    block(-9.7, -6, -9.1, 1.6);
    box(lit, "#f4efe6", 2.2, 0.9, 1.1, -6.4, 0.5, 1.2);
    box(glow, "#fff1c9", 1.4, 0.02, 0.8, -6.4, 0.98, 1.2);
    [-7.4, -6.4, -5.4, -7.1, -5.7].forEach((x, i) => cyl(lit, "#1c1612", 0.16, 0.14, 0.7, x, 0.4, i < 3 ? 2 : 0.4, 8));
    box(lit, "#f7f3ea", 2.4, 0.08, 1.15, 6.2, 0.74, -2.4);
    [[5.1, -2.4], [7.3, -2.4], [5.4, -3.3], [7, -1.5], [5.4, -1.5], [7, -3.3]].forEach((p) => {
      chairAt(p[0], p[1], "#1d3557", "#16304f");
      block(p[0] - 0.28, p[1] - 0.28, p[0] + 0.28, p[1] + 0.28);
    });
    block(5, -3.1, 7.4, -1.7);
    books(-8.2, -4.2, 5);
    books(-8.2, -1.6, 5);
    box(lit, "#1d3557", 1.5, 0.08, 0.7, -5.6, 0.74, -4.4);
    box(lit, "#10161e", 0.7, 0.4, 0.04, -5.6, 1.05, -4.7);
    box(glow, "#ffb15a", 0.55, 0.28, 0.02, -5.6, 1.05, -4.66);
    block(-6.5, -4.9, -4.7, -3.9);
    [-8.4, -6.6, -4.6, -2.6].forEach((x) => {
      box(lit, "#e7d3b4", 1.3, 0.22, 0.55, x, 0.18, 5.2);
      box(lit, "#f7f3ea", 0.35, 0.12, 0.35, x + 0.3, 0.32, 5.2);
    });
    for (let i = 0; i < 14; i += 1) box(lit, "#d9d0c2", 0.28, 0.08, 0.22, -8.2 + (i % 7) * 0.55, 0.16, 6.2 + Math.floor(i / 7) * 0.4);
    [[-8.6, 3.2], [8.4, 3.4], [8.2, -5.5], [-2.2, 6.8], [2.4, -5.8], [-6.2, 8.8]].forEach((p, i) => plantAt(p[0], p[1], 0.9 + (i % 3) * 0.2));
    for (let i = 0; i < 6; i += 1) box(glow, "#ffb15a", 0.35, 0.06, 0.35, -6 + i * 2.4, 2.25, 1.2);
    box(glow, "#fff1c9", 8, 0.03, 0.03, 0, 2.32, -6.8);
  }

  const litMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const paneMat = new THREE.MeshBasicMaterial({
    color: sales ? 0x9ad7e4 : lab ? 0xc6f1ff : 0xf0e2c8,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  merge(lit, litMat, group);
  merge(glow, glowMat, group);
  merge(panes, paneMat, group);

  const gloss = new THREE.Mesh(
    new THREE.PlaneGeometry(19.6, 20.4),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.2,
      roughness: 0.42,
      transparent: true,
      opacity: 0,
      envMapIntensity: 0.8,
    })
  );
  gloss.rotation.x = -Math.PI / 2;
  gloss.position.set(0, 0.085, 2.5);
  gloss.receiveShadow = true;
  gloss.raycast = function () {};
  group.add(gloss);

  let leds = null;
  if (blink.length) {
    leds = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.06, 0.04, 0.02),
      new THREE.MeshBasicMaterial({ color: 0x7ee0ff }),
      blink.length
    );
    leds.raycast = function () {};
    const dummy = new THREE.Object3D();
    blink.forEach((led, i) => {
      dummy.position.set(led.x, led.y, led.z);
      dummy.updateMatrix();
      leds.setMatrixAt(i, dummy.matrix);
    });
    group.add(leds);
  }

  const buttons = elevatorButtons(group, 12.92).concat(directory);
  const stations = lobby
    ? { texts: { x: -1.6, z: 7.2, face: Math.PI, pose: "sit" } }
    : sales
    ? {
      "opportunity-scout": { x: -5.4, z: 4.25, face: Math.PI, pose: "sit" },
      "personal-shopper": { x: -2.4, z: 4.25, face: Math.PI, pose: "sit" },
    }
    : lab
      ? {
        "business-lab": { x: -6.2, z: 3.15, face: Math.PI, pose: "sit" },
        "goal-tracker": { x: 7.6, z: -5.7, face: Math.PI, pose: "present" },
      }
      : { "money-manager": { x: -1.2, z: -3.2, face: Math.PI, pose: "sit" } };

  function pointBlocked(x, z) {
    if (x < -9.6 || x > 9.6 || z < -7.6 || z > 12.7) return "edge";
    for (let i = 0; i < blocks.length; i += 1) {
      const b = blocks[i];
      if (x > b.x0 - BOT_R && x < b.x1 + BOT_R && z > b.z0 - BOT_R && z < b.z1 + BOT_R) return "furniture";
    }
    return "";
  }

  function update(time) {
    if (!group.visible) return;
    if (live) {
      live.draw(live.ctx, time);
      live.tex.needsUpdate = true;
    }
    const motion = calmMotion ? 0 : time;
    if (arm) arm.rotation.y = Math.sin(motion * 0.7) * 0.6;
    if (door) door.rotation.y = motion * 0.4;
    if (drone) {
      drone.position.y = 1.05 + Math.sin(motion * 2) * 0.18;
      drone.rotation.y = motion * 0.8;
    }
    if (crowd && crowdHead) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 8; i += 1) {
        const lane = -4.6 + (i % 4) * 2.6;
        const z = calmMotion ? 8.2 - (i % 4) * 0.8 : 10.5 - ((time * 0.85 + i * 1.15) % 7.4);
        dummy.position.set(lane, 0.55, z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        crowd.setMatrixAt(i, dummy.matrix);
        dummy.position.y = 1.02;
        dummy.updateMatrix();
        crowdHead.setMatrixAt(i, dummy.matrix);
      }
      crowd.instanceMatrix.needsUpdate = true;
      crowdHead.instanceMatrix.needsUpdate = true;
    }
    if (leds) {
      const on = Math.sin(time * 5) > -0.2;
      leds.material.color.set(on ? 0x9af6ff : 0x1a3a44);
    }
  }

  return {
    id: lobby ? 0 : sales ? 41 : lab ? 43 : 44,
    group: group,
    glowMat: glowMat,
    gloss: gloss,
    elevatorButtons: buttons,
    pointBlocked: pointBlocked,
    stations: stations,
    meeting: sales
      ? { x0: -2.2, z0: -7.2, x1: 2.4, z1: -3.6 }
      : lab
        ? { x0: 4.4, z0: -7.2, x1: 8.6, z1: -3.6 }
        : { x0: 2.6, z0: 0.2, x1: 6.2, z1: 2.2 },
    update: update,
  };
}

function exteriorCore(scene) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#1a2433";
  ctx.fillRect(0, 0, 64, 128);
  for (let y = 6; y < 122; y += 12) {
    for (let x = 6; x < 58; x += 12) {
      ctx.fillStyle = (x + y) % 20 === 0 ? "#f6e2b0" : "#243044";
      ctx.fillRect(x, y, 6, 7);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  const mat = new THREE.MeshLambertMaterial({
    color: 0xb7c0cc,
    map: tex,
    emissive: 0xffe6bf,
    emissiveMap: tex,
    emissiveIntensity: 0.35,
  });
  // The old core sat at lobby height, in the south view, and filled the
  // frame whenever the elevator ride dipped the camera.
  const core = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 8), mat);
  core.name = "outside-sign";
  core.position.set(0, -8, 2);
  core.raycast = function () {};
  scene.add(core);
  const bandMat = new THREE.MeshBasicMaterial({ color: 0xffb15a });
  [-10, -7.5, -5].forEach((y) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.12, 8.2), bandMat);
    band.name = "outside-sign";
    band.position.set(0, y, 2);
    band.raycast = function () {};
    scene.add(band);
  });
  return mat;
}

export function buildExtraFloors(scene) {
  const lobby = buildKind("lobby");
  const sales = buildKind("sales");
  const lab = buildKind("lab");
  const pent = buildKind("pent");
  scene.add(lobby.group, sales.group, lab.group, pent.group);
  const coreMat = exteriorCore(scene);
  const byId = { 0: lobby, 41: sales, 43: lab, 44: pent };
  const glosses = [lobby.gloss, sales.gloss, lab.gloss, pent.gloss];

  function show(id) {
    lobby.group.visible = id === 0;
    sales.group.visible = id === 41;
    lab.group.visible = id === 43;
    pent.group.visible = id === 44;
  }

  function setNight(amount) {
    const k = amount === true ? 1 : amount === false ? 0 : amount;
    lobby.glowMat.color.setRGB(1 + k * 0.9, 1 + k * 0.55, 1 + k * 0.2);
    sales.glowMat.color.setRGB(1 + k * 0.4, 1 + k * 0.9, 1 + k * 0.7);
    lab.glowMat.color.setRGB(1 + k * 0.2, 1 + k * 0.5, 1 + k * 0.8);
    pent.glowMat.color.setRGB(1 + k * 0.9, 1 + k * 0.5, 1 + k * 0.15);
    coreMat.emissiveIntensity = 0.25 + k * 1.3;
  }

  function setQuality(level) {
    const high = level === "high";
    glosses.forEach((mesh) => {
      mesh.material.opacity = high ? 0.2 : 0;
      mesh.material.envMapIntensity = high ? 0.85 : 0;
    });
  }

  function update(time) {
    lobby.update(time);
    sales.update(time);
    lab.update(time);
    pent.update(time);
  }

  return {
    show: show,
    active: function (id) { return byId[id] || null; },
    setNight: setNight,
    setQuality: setQuality,
    update: update,
    setCalm: function (on) { calmMotion = !!on; },
    glosses: glosses,
    buttons: lobby.elevatorButtons.concat(sales.elevatorButtons, lab.elevatorButtons, pent.elevatorButtons),
  };
}
