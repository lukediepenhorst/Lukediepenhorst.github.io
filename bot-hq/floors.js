import * as THREE from "three";
import { addDistrict } from "./districts.js";
import {
  addSign,
  books,
  box,
  chair,
  cofferedCeiling,
  column,
  cyl,
  glassMaterial,
  glowMaterial,
  litMaterial,
  merge,
  mullions,
  plant,
  sofa,
  sphere,
} from "./kit.js";

/*
  Floors other than 42. Only the active interior is visible.

  G   double-height marble atrium with a mezzanine and fountain.
  41  sales bullpen, glass manager suite, huddle room, phone booths.
  43  skunkworks lab, printer farm, robot arm, glass server room, drone cage.
  PH  luxury penthouse with fireplace, kitchen, study, and terrace pool.
*/

const BOT_R = 0.18;
let calmMotion = false;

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
  ctx.fillStyle = "#101820";
  ctx.fillRect(0, 0, 512, 288);
  ctx.fillStyle = "#3ddecb";
  ctx.fillRect(0, 0, 512, 8);
  ctx.fillStyle = "#f7f1e8";
  ctx.font = "700 28px sans-serif";
  ctx.fillText("PIPELINE", 20, 48);
  ["Lead", "Call", "Demo", "Close"].forEach((name, i) => {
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
  ctx.fillStyle = "#071018";
  ctx.fillRect(0, 0, 512, 288);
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
    ctx.fillStyle = i % 2 ? "#3ddecb" : "#ffb15a";
    ctx.fillRect(280, 150 + i * 22, 40 + ((i * 37 + time * 20) % 140), 10);
  }
}

function shell(kind, lit, glow, blocks) {
  function block(x0, z0, x1, z1) {
    blocks.push({
      x0: Math.min(x0, x1),
      z0: Math.min(z0, z1),
      x1: Math.max(x0, x1),
      z1: Math.max(z0, z1),
    });
  }
  const lobby = kind === "lobby";
  const sales = kind === "sales";
  const lab = kind === "lab";
  const wallH = lobby ? 4.6 : 2.7;
  const wall = lobby ? "#f7f1e8" : sales ? "#d9e4ee" : lab ? "#e8eef0" : "#f4efe6";
  const floor = lobby ? "#efe8dc" : sales ? "#31445a" : lab ? "#d5dbe0" : "#e7dccb";
  const accent = sales ? "#3ddecb" : lab ? "#7ee0ff" : "#ffb15a";

  box(lit, floor, 20.2, 0.1, 21.2, 0, 0.02, 2.5);
  block(-10, -8.1, 10, -7.82);
  block(-10.15, -8, -9.82, 13);
  block(9.82, -8, 10.15, 13);
  block(-10, 12.85, 10, 13.15);
  if (!lobby) {
    block(-10, 7.85, -3.5, 8.15);
    block(-1.5, 7.85, 10, 8.15);
  }

  box(lit, wall, 20, wallH, 0.14, 0, wallH / 2, -8);
  box(lit, wall, 0.14, wallH, 21, -10, wallH / 2, 2.5);
  box(lit, wall, 0.14, wallH, 21, 10, wallH / 2, 2.5);
  if (lobby) {
    box(lit, wall, 7.2, wallH - 0.2, 0.12, -6.3, wallH / 2, 12.9);
    box(lit, wall, 7.2, wallH - 0.2, 0.12, 6.3, wallH / 2, 12.9);
    box(lit, "#c4a574", 20, 0.12, 0.18, 0, 2.55, -7.85);
  } else if (kind === "pent") {
    box(lit, wall, 6.2, 2.4, 0.12, -6.8, 1.2, 12.9);
    box(lit, wall, 6.2, 2.4, 0.12, 6.8, 1.2, 12.9);
  } else {
    box(lit, wall, 6.4, 2.4, 0.12, -6.75, 1.2, 8);
    box(lit, wall, 11.2, 2.4, 0.12, 4.3, 1.2, 8);
  }
  box(glow, accent, 16, 0.035, 0.04, 0, wallH - 0.12, -7.85);
  box(glow, "#ffb15a", 8, 0.03, 0.03, -2, 2.34, lobby ? 12.7 : 7.9);

  mullions(lit, "#cfd6de", 0, 1.25, -7.88, 19.2, 2.2, 0, 12);
  mullions(lit, "#cfd6de", -9.88, 1.25, 2.4, 20.2, 2.2, Math.PI / 2, 12);
  mullions(lit, "#cfd6de", 9.88, 1.25, 2.4, 20.2, 2.2, Math.PI / 2, 12);

  if (lobby) cofferedCeiling(lit, glow, "#f3eee6", "#e0d3c2", 4.7, -9.6, 9.6, -7.6, 12.4, 1.7);
  else if (sales) cofferedCeiling(lit, glow, "#d5dee8", "#9aafc2", 2.72, -9.6, 9.6, -7.6, 7.6, 1.5);
  else if (lab) {
    for (let i = 0; i < 10; i += 1) box(lit, "#8d949e", 19.2, 0.1, 0.12, 0, 2.58, -6.8 + i * 1.9);
  } else cofferedCeiling(lit, glow, "#f4efe6", "#d9cbb8", 2.72, -9.6, 9.6, -7.6, 7.4, 1.6);

  return block;
}

function buildKind(kind) {
  const group = new THREE.Group();
  group.name = "floor-" + kind;
  group.visible = false;
  const lit = [];
  const glow = [];
  const blocks = [];
  const sales = kind === "sales";
  const lab = kind === "lab";
  const lobby = kind === "lobby";
  const accent = sales ? "#3ddecb" : lab ? "#7ee0ff" : "#ffb15a";
  const block = shell(kind, lit, glow, blocks);

  let live = null;
  let arm = null;
  let crowd = null;
  let crowdHead = null;
  let drone = null;
  const blink = [];
  let door = null;
  const directory = [];

  if (lobby) {
    // Marble field, reception, security, lounge, coffee, art, mezzanine.
    for (let x = -8.4; x <= 8.4; x += 1.05) {
      for (let z = -6.6; z <= 11.4; z += 1.05) {
        box(lit, ((Math.round(x + z) & 1) === 0) ? "#f4efe6" : "#d9d0c2", 0.98, 0.02, 0.98, x, 0.08, z);
      }
    }
    box(lit, "#3e281c", 3.2, 1.05, 0.85, -1.4, 0.58, 6.4);
    box(glow, "#ffb15a", 2.8, 0.04, 0.04, -1.4, 1.12, 6.82);
    addSign(group, ["Luke's Bot HQ", "Diepenhorst Tower / Owned by Luke Diepenhorst"], 4.2, 0.78, -1.4, 2.05, -7.78, 0);
    block(-3.1, 5.9, 0.3, 6.9);
    [[0, "G  Lobby"], [41, "41  Sales"], [42, "42  HQ"], [43, "43  Lab"], [44, "PH  Penthouse"]].forEach((row, i) => {
      const button = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.22, 0.05),
        new THREE.MeshBasicMaterial({ color: i === 2 ? 0xffb15a : 0x2a241c })
      );
      button.position.set(5.6, 2.15 - i * 0.28, -7.72);
      button.userData.floor = row[0];
      group.add(button);
      directory.push(button);
    });
    box(lit, "#1c1612", 2.6, 1.8, 0.08, 5.6, 1.55, -7.82);
    door = new THREE.Group();
    const wingMat = glassMaterial(0xd5eef8, 0.32);
    for (let i = 0; i < 4; i += 1) {
      const wing = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.3), wingMat);
      wing.position.x = 0.55;
      wing.rotation.y = (i / 4) * Math.PI * 2;
      door.add(wing);
    }
    door.position.set(0.2, 1.2, 11.5);
    group.add(door);
    cyl(lit, "#8d8a84", 0.12, 0.12, 2.4, 0.2, 1.2, 11.5, 12);
    [-2.4, 2.4].forEach((x) => {
      box(lit, "#1c2430", 0.14, 1.15, 0.75, x, 0.62, 9.6);
      box(glow, "#7ee0ff", 0.04, 0.42, 0.04, x, 0.75, 10.0);
      block(x - 0.3, 9.2, x + 0.3, 10.05);
    });
    [[-5.4, 2.2], [-5.4, 4.2], [4.6, 2.4], [4.6, 4.4], [1.4, 3.2], [-1.6, 3.4]].forEach((p) => {
      chair(lit, p[0], p[1], "#1d3557", "#16304f");
      block(p[0] - 0.3, p[1] - 0.3, p[0] + 0.3, p[1] + 0.3);
    });
    sofa(lit, -6.6, 0.4, 2.4, "#8d3a32", "#6b2d3c");
    block(-7.9, -0.1, -5.3, 0.95);
    box(lit, "#f7f3ea", 1.8, 0.95, 0.55, 6.6, 0.52, 5.2);
    box(glow, "#ffb15a", 0.45, 0.28, 0.08, 6.6, 1.1, 5.5);
    for (let i = 0; i < 6; i += 1) cyl(lit, "#1c1612", 0.15, 0.13, 0.64, 5.5 + (i % 3) * 0.7, 0.36, 4.4 + Math.floor(i / 3) * 0.7, 12);
    block(5.2, 4.1, 7.4, 5.6);
    for (let i = 0; i < 6; i += 1) {
      box(lit, i % 2 ? "#1d3557" : "#c4554a", 1.25, 1.05, 0.06, -9.82, 1.7, -4.2 + i * 1.7);
      box(glow, "#fff1c9", 1.0, 0.8, 0.02, -9.76, 1.7, -4.2 + i * 1.7);
    }
    // Mezzanine and stair.
    box(lit, "#e7dccb", 8.4, 0.12, 3.2, -5.2, 2.55, -5.6);
    box(lit, "#c4a574", 8.4, 0.7, 0.08, -5.2, 2.95, -4.05);
    for (let i = 0; i < 10; i += 1) {
      box(lit, "#d9d0c2", 1.3, 0.12, 0.32, -0.4, 0.18 + i * 0.24, -3.4 - i * 0.28);
    }
    block(-9.5, -7.3, -1.0, -4.0);
    const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.14, 0.5, 4, 8), new THREE.MeshLambertMaterial({ color: 0x243044 }), 10);
    const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshLambertMaterial({ color: 0xe6c2a6 }), 10);
    body.raycast = head.raycast = function () {};
    group.add(body, head);
    crowd = body;
    crowdHead = head;
  } else if (sales) {
    box(lit, "#15202c", 18.6, 0.03, 14.5, -0.4, 0.08, 0.4);
    for (let c = 0; c < 8; c += 1) {
      for (let r = 0; r < 5; r += 1) {
        const x = -6.8 + c * 1.65;
        const z = -4.8 + r * 1.65;
        if (x > 5.0 && z < -1.0) continue;
        box(lit, "#243044", 1.25, 0.06, 0.64, x, 0.76, z);
        box(lit, "#10161e", 0.44, 0.3, 0.04, x - 0.24, 1.08, z - 0.24);
        box(lit, "#10161e", 0.44, 0.3, 0.04, x + 0.24, 1.08, z - 0.24);
        box(glow, accent, 0.36, 0.22, 0.02, x - 0.24, 1.08, z - 0.2);
        box(glow, "#7ee0ff", 0.36, 0.22, 0.02, x + 0.24, 1.08, z - 0.2);
        chair(lit, x, z + 0.62, "#16304f", "#102038");
        box(lit, "#10161e", 0.16, 0.06, 0.1, x + 0.28, 0.86, z + 0.78);
        block(x - 0.68, z - 0.38, x + 0.68, z + 0.38);
      }
    }
    sofa(lit, -8.3, 2.6, 2.6, "#c4554a", "#8d3a32");
    block(-9.1, 1.2, -7.5, 4.0);
    box(lit, "#15202c", 3.2, 0.08, 1.15, 0.2, 0.76, -6.2);
    block(-1.5, -6.85, 1.9, -5.55);
    [6.5, 7.8, 9.1].forEach((x) => {
      box(lit, "#1c2430", 0.9, 2.15, 0.9, x, 1.12, 9.5);
      box(glow, accent, 0.5, 0.32, 0.02, x, 1.2, 9.02);
      block(x - 0.5, 9.0, x + 0.5, 10.0);
    });
    box(lit, "#f4efe6", 2.2, 0.9, 0.6, -7.4, 0.5, 9.6);
    [-8.4, -7.4, -6.4].forEach((x) => cyl(lit, "#c4554a", 0.15, 0.13, 0.62, x, 0.35, 8.7, 12));
    block(-8.8, 9.2, -6.2, 10.0);
    const glass = glassMaterial(0x9ad7e4, 0.2);
    [[2.6, 1.7, 7.4, 1.55, -4.6, 0], [2.6, 1.7, 7.4, 1.55, -2.2, 0], [2.4, 1.7, 6.15, 1.55, -3.4, 1], [2.4, 1.7, 8.65, 1.55, -3.4, 1]].forEach((spec) => {
      const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(spec[0], spec[1]), glass);
      if (spec[5]) wallMesh.rotation.y = Math.PI / 2;
      wallMesh.position.set(spec[2], spec[3], spec[4]);
      wallMesh.raycast = function () {};
      group.add(wallMesh);
    });
    box(lit, "#15202c", 1.6, 0.08, 0.7, 7.2, 0.74, -3.5);
    chair(lit, 7.2, -2.7, "#1d3557", "#16304f", Math.PI);
    block(6.3, -4.9, 8.7, -2.3);
    live = screenMesh(drawPipeline);
    live.mesh.position.set(-1.2, 1.55, -7.72);
    group.add(live.mesh);
  } else if (lab) {
    for (let c = 0; c < 4; c += 1) {
      for (let r = 0; r < 3; r += 1) {
        const x = -6.5 + c * 2.45;
        const z = -3.6 + r * 2.25;
        box(lit, "#f7f4ee", 1.85, 0.08, 0.74, x, 0.8, z);
        cyl(lit, "#8d8a84", 0.04, 0.04, 0.72, x - 0.75, 0.4, z - 0.25, 8);
        cyl(lit, "#8d8a84", 0.04, 0.04, 0.72, x + 0.75, 0.4, z - 0.25, 8);
        box(glow, "#7ee0ff", 1.45, 0.02, 0.06, x, 0.86, z);
        for (let t = 0; t < 5; t += 1) box(lit, t % 2 ? "#ffb15a" : "#2c313a", 0.08, 0.06, 0.26, x - 0.55 + t * 0.26, 0.9, z);
        block(x - 0.98, z - 0.48, x + 0.98, z + 0.48);
      }
    }
    [2.0, 3.4, 4.8, 6.2].forEach((x, i) => {
      box(lit, "#2c3440", 0.75, 0.7, 0.6, x, 0.45, 6.5);
      box(glow, i % 2 ? "#ffb15a" : "#7ee0ff", 0.42, 0.05, 0.42, x, 0.84, 6.5);
      box(lit, "#10161e", 0.08, 0.42, 0.08, x, 1.1, 6.5);
      block(x - 0.42, 6.15, x + 0.42, 6.9);
    });
    const glass = glassMaterial(0xc6f1ff, 0.18);
    const serverGlass = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.3), glass);
    serverGlass.rotation.y = Math.PI / 2;
    serverGlass.position.set(7.65, 1.25, 1);
    serverGlass.raycast = function () {};
    group.add(serverGlass);
    block(8.1, -1.9, 8.95, 3.9);
    [-6.2, -4.6, -3].forEach((x) => {
      box(lit, "#f7f7f2", 1.4, 1.15, 0.06, x, 1.45, -7.78);
      box(glow, "#10161e", 1.1, 0.02, 0.02, x, 1.75, -7.74);
    });
    box(lit, "#102028", 2.3, 0.1, 1.15, 5.8, 0.74, -4.6);
    box(glow, "#7ee0ff", 1.6, 0.03, 0.75, 5.8, 0.82, -4.6);
    block(4.6, -5.25, 7.1, -3.95);
    live = screenMesh(drawHolo);
    live.mesh.position.set(5.8, 1.2, -4.05);
    live.mesh.rotation.x = -0.9;
    group.add(live.mesh);
    arm = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.16, 14), new THREE.MeshLambertMaterial({ color: 0x2a3340 }));
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75, 0.1), new THREE.MeshLambertMaterial({ color: 0xffb15a }));
    upper.position.y = 0.42;
    const fore = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), new THREE.MeshLambertMaterial({ color: 0x7ee0ff }));
    fore.position.set(0.16, 0.78, 0);
    arm.add(base, upper, fore);
    arm.position.set(5.2, 0.88, 2.5);
    group.add(arm);
    block(4.9, 2.15, 5.6, 2.85);
    for (let i = 0; i < 8; i += 1) {
      box(lit, "#8d8a84", 0.05, 1.7, 0.05, -8.7, 0.9, -6.3 + i * 0.42);
      box(lit, "#8d8a84", 0.05, 1.7, 0.05, -6.1, 0.9, -6.3 + i * 0.42);
    }
    box(lit, "#8d8a84", 2.7, 0.05, 0.05, -7.4, 1.7, -6.3);
    box(lit, "#8d8a84", 2.7, 0.05, 0.05, -7.4, 1.7, -3.3);
    block(-8.9, -6.5, -5.9, -3.1);
    drone = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.48), new THREE.MeshLambertMaterial({ color: 0xffb15a }));
    drone.position.set(-7.4, 1.15, -4.8);
    drone.raycast = function () {};
    group.add(drone);
    box(lit, "#10161e", 2.6, 0.04, 2.6, 1.2, 0.08, 5.1);
  } else {
    box(lit, "#f4efe6", 19.4, 0.04, 19.2, 0, 0.08, 2.2);
    box(lit, "#6b2d3c", 5.6, 0.03, 3.6, -0.4, 0.11, 0.5);
    sofa(lit, -1.6, -0.2, 2.8, "#1d3557", "#16304f");
    sofa(lit, 1.6, 1.0, 2.4, "#c4554a", "#8d3a32");
    box(lit, "#e7d3b4", 1.3, 0.08, 0.65, 0, 0.34, 0.35);
    block(-3.2, -0.7, 0.1, 0.4);
    block(0.3, 0.5, 2.9, 1.55);
    box(lit, "#2a241c", 2.5, 1.2, 0.36, 3.5, 0.72, -6.55);
    block(2.2, -7.1, 4.8, -6.15);
    box(lit, "#f4efe6", 2.4, 0.92, 1.15, -6.4, 0.5, 1.3);
    box(glow, "#fff1c9", 1.6, 0.02, 0.85, -6.4, 0.98, 1.3);
    [-7.4, -6.4, -5.4].forEach((x) => cyl(lit, "#1c1612", 0.15, 0.13, 0.68, x, 0.38, 2.15, 12));
    block(-7.7, 0.7, -5.1, 1.95);
    box(lit, "#f7f3ea", 2.5, 0.08, 1.2, 6.2, 0.74, -2.4);
    [[5.1, -2.4], [7.3, -2.4], [5.4, -3.3], [7, -1.5]].forEach((p) => {
      chair(lit, p[0], p[1], "#1d3557", "#16304f");
      block(p[0] - 0.28, p[1] - 0.28, p[0] + 0.28, p[1] + 0.28);
    });
    block(5, -3.2, 7.5, -1.6);
    books(lit, -8.2, -4.2, 5);
    books(lit, -8.2, -1.6, 5);
    block(-9.1, -4.5, -7.3, -1.3);
    box(lit, "#1d3557", 1.5, 0.08, 0.7, -5.6, 0.74, -4.4);
    box(glow, "#ffb15a", 0.55, 0.28, 0.02, -5.6, 1.05, -4.66);
    block(-6.5, -4.9, -4.7, -3.9);
    box(lit, "#5c3b2a", 2.6, 0.9, 0.7, 7.4, 0.5, 3.4);
    box(glow, "#fff1c9", 2.2, 0.06, 0.06, 7.4, 0.98, 3.75);
    box(lit, "#f7f3ea", 0.45, 0.55, 0.35, 6.6, 1.15, 3.4);
    sphere(lit, "#e07a3a", 0.12, 6.5, 1.35, 3.55, 10);
    sphere(lit, "#f4efe6", 0.1, 6.75, 1.32, 3.3, 10);
    [-0.7, 0, 0.7].forEach((dx) => cyl(lit, "#1c1612", 0.14, 0.14, 0.62, 7.4 + dx, 0.36, 2.55, 12));
    addSign(group, ["Juice  ·  Coffee"], 1.6, 0.38, 7.4, 1.55, 3.85, 0);
    block(6.2, 3.0, 8.6, 3.85);
    box(lit, "#7eb8d4", 4.4, 0.1, 2.5, -6.2, 0.1, 6.5);
    box(glow, "#d7f4ff", 4.1, 0.02, 2.2, -6.2, 0.18, 6.5);
    [-8.4, -6.6, -4.6, -2.6].forEach((x) => {
      box(lit, "#e7d3b4", 1.3, 0.22, 0.55, x, 0.18, 9.4);
      box(lit, "#f7f3ea", 0.35, 0.12, 0.35, x + 0.3, 0.32, 9.4);
    });
    block(-9.2, 8.9, -1.8, 10.0);
  }

  // Shared density: plants, lamps, columns where the plan allows.
  for (let i = 0; i < 22; i += 1) {
    const x = -8.6 + (i % 11) * 1.7;
    const z = i < 11 ? -6.9 : 11.2;
    if (Math.abs(x) < 1.6 && z > 8) continue;
    plant(lit, x, z, 0.85 + (i % 3) * 0.12);
  }
  for (let i = 0; i < 12; i += 1) {
    sphere(glow, accent, 0.07, -7.4 + i * 1.3, lobby ? 4.35 : 2.42, i % 2 ? 1.4 : -2.2, 10);
  }
  if (lobby) {
    [-7.4, 7.4].forEach((x) => column(lit, glow, x, 8.6, 4.4, "#f7f3ea", "#e0b15a"));
  }

  addDistrict(kind, lit, glow);

  // Perimeter density only, so plants and lamps stay off desks and aisles.
  for (let i = 0; i < 28; i += 1) {
    const x = -9.1 + (i % 14) * 1.4;
    const z = i < 14 ? -7.15 : 12.15;
    if (Math.abs(x) < 1.5 && z > 8) continue;
    plant(lit, x, z, 0.7 + (i % 3) * 0.1);
    sphere(glow, accent, 0.055, x, lobby ? 4.28 : 2.36, z > 0 ? 7.4 : -6.4, 10);
  }
  for (let i = 0; i < 16; i += 1) {
    cyl(lit, "#cfd6de", 0.035, 0.04, 1.15, -9.2, 0.62, -6.4 + i * 1.15, 12);
    cyl(lit, "#cfd6de", 0.035, 0.04, 1.15, 9.2, 0.62, -6.4 + i * 1.15, 12);
    sphere(lit, "#2f6f4e", 0.22, -9.15, 1.35, -6.4 + i * 1.15, 12);
    sphere(lit, "#3d8a52", 0.18, 9.15, 1.32, -6.4 + i * 1.15, 12);
  }
  if (lab) {
    for (let i = 0; i < 20; i += 1) {
      box(lit, "#2c3440", 0.42, 0.28, 0.32, -8.4 + (i % 5) * 0.7, 0.28, 8.6 + Math.floor(i / 5) * 0.55);
      sphere(glow, "#7ee0ff", 0.06, -8.4 + (i % 5) * 0.7, 0.48, 8.6 + Math.floor(i / 5) * 0.55, 10);
    }
  }

  const litMat = litMaterial();
  const glowMat = glowMaterial();
  merge(lit, litMat, group);
  merge(glow, glowMat, group);

  const paneMat = glassMaterial(sales ? 0x9ad7e4 : lab ? 0xc6f1ff : 0xf0e2c8, 0.2);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(19.4, 2.2), paneMat);
  pane.position.set(0, 1.25, -7.86);
  pane.raycast = function () {};
  group.add(pane);

  const gloss = new THREE.Mesh(
    new THREE.PlaneGeometry(19.6, 20.4),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.18,
      roughness: 0.32,
      transparent: true,
      opacity: 0,
      envMapIntensity: 0.9,
    })
  );
  gloss.rotation.x = -Math.PI / 2;
  gloss.position.set(0, 0.095, 2.5);
  gloss.receiveShadow = true;
  gloss.raycast = function () {};
  group.add(gloss);

  let leds = null;
  if (lab) {
    for (let n = 0; n < 18; n += 1) blink.push({ x: 8.2, y: 0.4 + (n % 6) * 0.26, z: -1.4 + Math.floor(n / 6) * 1.1 });
  }
  if (blink.length) {
    leds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: 0x7ee0ff }), blink.length);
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
    ? { texts: { x: -1.4, z: 7.4, face: Math.PI, pose: "sit" } }
    : sales
      ? {
        "opportunity-scout": { x: -5.2, z: 4.3, face: Math.PI, pose: "sit" },
        "personal-shopper": { x: -2.0, z: 4.3, face: Math.PI, pose: "sit" },
      }
      : lab
        ? {
          "business-lab": { x: -6.5, z: 3.2, face: Math.PI, pose: "sit" },
          "goal-tracker": { x: 4.6, z: -5.6, face: Math.PI, pose: "present" },
        }
        : { "money-manager": { x: -5.6, z: -3.4, face: Math.PI, pose: "sit" } };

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
      drone.position.y = 1.1 + Math.sin(motion * 2) * 0.18;
      drone.rotation.y = motion * 0.8;
    }
    if (crowd && crowdHead) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 10; i += 1) {
        const lane = -4.6 + (i % 5) * 2.2;
        const z = calmMotion ? 8.4 - (i % 4) * 0.8 : 11.2 - ((time * 0.85 + i * 1.05) % 8.2);
        dummy.position.set(lane, 0.5, z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        crowd.setMatrixAt(i, dummy.matrix);
        dummy.position.y = 0.98;
        dummy.updateMatrix();
        crowdHead.setMatrixAt(i, dummy.matrix);
      }
      crowd.instanceMatrix.needsUpdate = true;
      crowdHead.instanceMatrix.needsUpdate = true;
    }
    if (leds) leds.material.color.set(Math.sin(time * 5) > -0.2 ? 0x9af6ff : 0x1a3a44);
  }

  return {
    id: lobby ? 0 : sales ? 41 : lab ? 43 : 44,
    group: group,
    glowMat: glowMat,
    gloss: gloss,
    elevatorButtons: buttons,
    pointBlocked: pointBlocked,
    stations: stations,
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
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const mat = new THREE.MeshLambertMaterial({
    color: 0xb7c0cc,
    map: tex,
    emissive: 0xffe6bf,
    emissiveMap: tex,
    emissiveIntensity: 0.35,
  });
  const core = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 8), mat);
  core.name = "outside-sign";
  core.position.set(0, -8, 2);
  core.raycast = function () {};
  scene.add(core);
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
      mesh.material.opacity = high ? 0.22 : 0;
      mesh.material.envMapIntensity = high ? 0.9 : 0;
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
    groups: { 0: lobby.group, 41: sales.group, 43: lab.group, 44: pent.group },
  };
}
