import * as THREE from "three";
import {
  addSign,
  books,
  box,
  chair,
  column,
  cyl,
  glassMaterial,
  glowMaterial,
  litMaterial,
  marbleTexture,
  merge,
  mullions,
  plant,
  sofa,
  sphere,
} from "./kit.js";

/*
  Luke's CEO home, a modern house on the southeast lawn of Diepenhorst Tower.

  Local origin sits at the front door. World placement is HOME_ORIGIN.
  Rooms, left to right when you walk in: garage, gym, living, kitchen,
  office, bedroom, faith and sports walls, then the backyard pool.
*/

export const HOME_ORIGIN = { x: 34, z: 30 };
export const HOME_ID = -1;

const BOT_R = 0.2;

function world(x, z) {
  return { x: HOME_ORIGIN.x + x, z: HOME_ORIGIN.z + z };
}

export function buildHome(scene) {
  const group = new THREE.Group();
  group.name = "ceo-home";
  group.position.set(HOME_ORIGIN.x, 0, HOME_ORIGIN.z);
  scene.add(group);

  const lit = [];
  const glow = [];
  const blocks = [];
  function block(x0, z0, x1, z1) {
    blocks.push({
      x0: Math.min(x0, x1),
      z0: Math.min(z0, z1),
      x1: Math.max(x0, x1),
      z1: Math.max(z0, z1),
    });
  }

  // Grounds, driveway, and the walk that meets the tower plaza.
  box(lit, "#3f6d45", 46, 0.08, 38, 2, -0.08, 4);
  box(lit, "#cfc6b6", 4.2, 0.06, 18, 0, -0.02, -10);
  box(lit, "#d9d0c2", 16, 0.05, 3.2, -12, -0.03, -8.4);
  box(lit, "#2c3138", 3.4, 0.04, 14, 8.6, -0.03, -9);
  for (let i = 0; i < 10; i += 1) {
    box(lit, "#efe8dc", 0.7, 0.03, 0.18, 0, 0.02, -3.2 - i * 1.35);
  }

  // Shell: marble floor, warm plaster, glass south wall.
  box(lit, "#efe8dc", 22.4, 0.12, 16.4, 0, 0.04, 2.2);
  box(lit, "#f7f3ea", 22.2, 3.4, 0.16, 0, 1.7, -5.9);
  box(lit, "#f7f3ea", 0.16, 3.4, 16.2, -11.1, 1.7, 2.2);
  box(lit, "#f7f3ea", 0.16, 3.4, 16.2, 11.1, 1.7, 2.2);
  box(lit, "#f4efe6", 8.4, 3.2, 0.14, -6.8, 1.6, 10.2);
  box(lit, "#f4efe6", 8.2, 3.2, 0.14, 6.9, 1.6, 10.2);
  box(glow, "#ffb15a", 18, 0.04, 0.04, 0, 3.22, -5.78);
  [-8.4, -4.2, 4.2, 8.4].forEach((x) => column(lit, glow, x, -2.4, 3.2, "#f7f3ea", "#d4b483"));

  block(-11.2, -6.05, 11.2, -5.75);
  block(-11.25, -6, -10.95, 10.4);
  block(10.95, -6, 11.25, 10.4);
  block(-11.2, 10.05, -2.4, 10.35);
  block(2.5, 10.05, 11.2, 10.35);

  // Entry: Luke Diepenhorst sign, console, runner.
  box(lit, "#1c1612", 3.6, 0.08, 1.1, 0, 0.12, -4.4);
  box(lit, "#5c3b2a", 2.4, 0.82, 0.42, 0, 0.48, -5.35);
  box(glow, "#ffb15a", 2.1, 0.03, 0.03, 0, 0.92, -5.12);
  addSign(group, ["Luke Diepenhorst", "CEO  ·  Diepenhorst Tower"], 3.4, 0.85, 0, 2.15, -5.78, 0, "#14110e", "#f7f1ea", "#ffb15a");
  plant(lit, -2.4, -4.6, 1.05);
  plant(lit, 2.4, -4.6, 1.05);
  block(-1.3, -5.6, 1.3, -5.05);

  // Living room: wide screen, sectional, rug, fireplace.
  box(lit, "#6b2d3c", 6.4, 0.03, 4.2, -3.4, 0.12, 1.4);
  sofa(lit, -3.4, 2.6, 3.4, "#1d3557", "#16304f");
  sofa(lit, -5.6, 0.6, 2.2, "#243044", "#1a2433");
  box(lit, "#c4a574", 1.3, 0.08, 0.7, -3.2, 0.34, 0.9);
  box(lit, "#10161e", 3.6, 2.05, 0.08, -3.4, 1.7, -0.55);
  box(glow, "#7ee0ff", 3.3, 1.8, 0.02, -3.4, 1.7, -0.5);
  box(lit, "#2a241c", 2.6, 1.15, 0.38, -3.4, 0.7, 4.55);
  for (let i = 0; i < 8; i += 1) {
    box(glow, i % 2 ? "#ffb15a" : "#fff1c9", 0.16, 0.1, 0.03, -4.2 + (i % 4) * 0.5, 0.4 + Math.floor(i / 4) * 0.28, 4.38);
  }
  block(-5.3, 2.1, -1.5, 3.15);
  block(-4.0, 0.5, -2.4, 1.3);
  block(-5.3, -0.7, -1.5, -0.35);
  block(-4.8, 4.3, -2.0, 4.85);

  // Command office: desk and live bot-status screens.
  box(lit, "#3e2a1c", 2.6, 0.08, 1.05, 5.4, 0.76, -3.4);
  box(lit, "#2a1c12", 0.08, 0.7, 0.9, 4.2, 0.38, -3.4);
  box(lit, "#2a1c12", 0.08, 0.7, 0.9, 6.6, 0.38, -3.4);
  chair(lit, 5.4, -2.45, "#1d3557", "#16304f", Math.PI);
  [-0.7, 0, 0.7].forEach((dx, i) => {
    box(lit, "#10161e", 0.62, 0.4, 0.04, 5.4 + dx, 1.18, -3.78);
    box(glow, i === 1 ? "#3ddecb" : "#7ee0ff", 0.54, 0.32, 0.02, 5.4 + dx, 1.18, -3.75);
  });
  books(lit, 8.6, -4.6, 5);
  block(4.0, -4.0, 6.8, -2.8);
  block(7.8, -4.85, 9.4, -4.35);

  const statusCanvas = document.createElement("canvas");
  statusCanvas.width = 512;
  statusCanvas.height = 288;
  const statusCtx = statusCanvas.getContext("2d");
  const statusTex = new THREE.CanvasTexture(statusCanvas);
  statusTex.colorSpace = THREE.SRGBColorSpace;
  const statusMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 1.35),
    new THREE.MeshBasicMaterial({ map: statusTex })
  );
  statusMesh.position.set(5.4, 1.85, -5.72);
  statusMesh.raycast = function () {};
  group.add(statusMesh);

  // Kitchen and juice / coffee bar. No alcohol.
  box(lit, "#f4efe6", 4.6, 0.92, 1.15, 6.2, 0.5, 2.2);
  box(lit, "#d9d3c6", 4.7, 0.06, 1.22, 6.2, 0.98, 2.2);
  box(glow, "#fff1c9", 4.2, 0.03, 0.04, 6.2, 1.04, 2.72);
  [-1.2, 0, 1.2].forEach((dx) => cyl(lit, "#1c1612", 0.16, 0.14, 0.64, 6.2 + dx, 0.36, 3.15, 12));
  box(lit, "#2c3138", 0.7, 0.55, 0.45, 4.4, 1.28, 2.15);
  cyl(lit, "#c0c6ce", 0.08, 0.08, 0.22, 4.4, 1.62, 2.15, 10);
  sphere(lit, "#e07a3a", 0.1, 7.6, 1.12, 2.05, 10);
  sphere(lit, "#f4efe6", 0.09, 7.85, 1.1, 2.2, 10);
  sphere(lit, "#c4554a", 0.09, 7.45, 1.08, 2.25, 10);
  box(lit, "#f7f3ea", 1.6, 1.7, 0.7, 9.4, 0.9, 0.4);
  box(glow, "#9ad7e4", 1.2, 0.08, 0.04, 9.4, 1.4, 0.78);
  addSign(group, ["Juice  ·  Coffee", "Fresh fruit, no alcohol"], 1.8, 0.42, 6.2, 1.85, 1.55, 0, "#1c1612", "#fff1c9", "#3ddecb");
  block(3.8, 1.55, 8.6, 2.85);
  block(9.0, 0.0, 9.85, 0.85);

  // Bedroom suite.
  box(lit, "#d9cbb8", 4.2, 0.04, 3.6, -7.6, 0.12, 6.6);
  box(lit, "#f7f3ea", 2.2, 0.28, 2.6, -7.6, 0.32, 6.8);
  box(lit, "#e7d3b4", 2.2, 0.16, 0.7, -7.6, 0.5, 5.7);
  box(lit, "#1d3557", 2.15, 0.08, 1.5, -7.6, 0.5, 7.15);
  box(lit, "#5c3b2a", 0.5, 0.42, 0.42, -9.1, 0.28, 5.7);
  box(lit, "#5c3b2a", 0.5, 0.42, 0.42, -6.1, 0.28, 5.7);
  box(glow, "#fff1c9", 0.18, 0.12, 0.18, -9.1, 0.55, 5.7);
  box(glow, "#fff1c9", 0.18, 0.12, 0.18, -6.1, 0.55, 5.7);
  block(-8.8, 5.4, -6.4, 8.2);

  // Gym corner: rack, bench, football, plates.
  box(lit, "#2a3138", 3.2, 0.04, 2.6, 7.6, 0.12, 6.8);
  box(lit, "#1c2430", 1.6, 0.12, 0.42, 7.2, 0.42, 6.4);
  cyl(lit, "#8d949e", 0.04, 0.04, 1.5, 6.5, 0.85, 7.6, 10);
  cyl(lit, "#8d949e", 0.04, 0.04, 1.5, 8.7, 0.85, 7.6, 10);
  box(lit, "#c0c6ce", 2.3, 0.06, 0.06, 7.6, 1.55, 7.6);
  sphere(lit, "#8d5a3a", 0.16, 8.6, 0.28, 6.2, 10);
  box(lit, "#c4554a", 0.28, 0.08, 0.28, 6.6, 0.22, 6.1);
  box(lit, "#1d3557", 0.28, 0.08, 0.28, 6.95, 0.22, 6.1);
  addSign(group, ["Training", "Football first"], 1.5, 0.38, 7.6, 2.2, 8.55, Math.PI, "#14110e", "#f7f1ea", "#c4554a");
  block(6.2, 6.1, 9.0, 8.0);

  // Faith corner: wood cross and a verse wall. Quiet, not flashy.
  box(lit, "#5c3b2a", 0.12, 1.35, 0.08, -9.6, 1.7, -1.2);
  box(lit, "#5c3b2a", 0.72, 0.12, 0.08, -9.6, 2.05, -1.2);
  box(lit, "#f4efe6", 1.8, 1.5, 0.06, -9.55, 1.55, -2.6, Math.PI / 2);
  addSign(
    group,
    ["Philippians 4:13", "I can do all things"],
    1.7,
    0.7,
    -9.48,
    1.55,
    -2.6,
    Math.PI / 2,
    "#f7f3ea",
    "#3e2a1c",
    "#c4a574"
  );
  plant(lit, -9.4, -0.2, 0.8);

  // Sports display: Michigan State green/white, Detroit Lions Honolulu blue/silver.
  box(lit, "#18453B", 2.4, 1.5, 0.08, -9.7, 1.7, 2.4, Math.PI / 2);
  box(lit, "#FFFFFF", 1.6, 0.12, 0.02, -9.64, 2.15, 2.4, Math.PI / 2);
  addSign(group, ["Michigan State", "Spartans"], 1.8, 0.55, -9.62, 1.55, 2.4, Math.PI / 2, "#18453B", "#FFFFFF", "#FFFFFF");
  box(lit, "#0076B6", 2.4, 1.5, 0.08, -9.7, 1.7, 4.5, Math.PI / 2);
  box(lit, "#B0B7BC", 1.6, 0.12, 0.02, -9.64, 2.15, 4.5, Math.PI / 2);
  addSign(group, ["Detroit Lions", "Honolulu Blue"], 1.8, 0.55, -9.62, 1.55, 4.5, Math.PI / 2, "#0076B6", "#E8EEF2", "#B0B7BC");
  sphere(lit, "#8d5a3a", 0.18, -9.2, 0.3, 3.4, 10);

  // Garage with a supercar.
  box(lit, "#3a4048", 5.2, 0.05, 5.4, 8.2, 0.1, -8.6);
  box(lit, "#d8dde4", 1.7, 0.42, 3.6, 8.2, 0.42, -8.6);
  box(lit, "#1a222c", 1.55, 0.28, 1.5, 8.2, 0.72, -8.9);
  box(glow, "#7ee0ff", 1.2, 0.08, 0.04, 8.2, 0.78, -8.1);
  cyl(lit, "#1c1612", 0.28, 0.28, 0.18, 7.45, 0.28, -7.4, 14, Math.PI / 2);
  cyl(lit, "#1c1612", 0.28, 0.28, 0.18, 8.95, 0.28, -7.4, 14, Math.PI / 2);
  cyl(lit, "#1c1612", 0.28, 0.28, 0.18, 7.45, 0.28, -9.8, 14, Math.PI / 2);
  cyl(lit, "#1c1612", 0.28, 0.28, 0.18, 8.95, 0.28, -9.8, 14, Math.PI / 2);
  box(glow, "#ff4d4d", 0.18, 0.08, 0.04, 7.6, 0.48, -10.35);
  box(glow, "#ff4d4d", 0.18, 0.08, 0.04, 8.8, 0.48, -10.35);
  box(lit, "#cfd6de", 4.6, 2.4, 0.08, 8.2, 1.3, -11.2);
  block(7.2, -10.5, 9.2, -6.7);

  // Backyard infinity pool, loungers, patio.
  box(lit, "#d9d0c2", 10, 0.06, 6.4, -1.2, 0.02, 13.4);
  box(lit, "#4aa3c7", 6.4, 0.18, 3.2, -1.2, 0.08, 13.6);
  box(glow, "#d7f4ff", 6.0, 0.02, 2.8, -1.2, 0.2, 13.6);
  box(lit, "#e7d3b4", 0.55, 0.22, 1.5, -5.2, 0.18, 13.2);
  box(lit, "#e7d3b4", 0.55, 0.22, 1.5, 2.8, 0.18, 13.2);
  box(lit, "#f7f3ea", 0.4, 0.1, 0.4, -5.2, 0.32, 12.7);
  box(lit, "#f7f3ea", 0.4, 0.1, 0.4, 2.8, 0.32, 12.7);
  plant(lit, -6.4, 12.2, 1.1);
  plant(lit, 4.2, 12.4, 1.15);
  plant(lit, -6.2, 15.4, 0.95);
  plant(lit, 4.4, 15.2, 1.0);
  block(-4.5, 11.9, 2.1, 15.3);

  // Extra density: lamps, trim, hedges, roof parapet.
  for (let i = 0; i < 16; i += 1) {
    const x = -9.6 + (i % 8) * 2.6;
    const z = i < 8 ? -5.2 : 9.4;
    cyl(lit, "#c0c6ce", 0.04, 0.05, 1.5, x, 0.8, z, 10);
    sphere(glow, "#fff1c9", 0.1, x, 1.6, z, 10);
  }
  for (let i = 0; i < 18; i += 1) {
    plant(lit, -14 + (i % 9) * 3.4, i < 9 ? -14.5 : 16.8, 0.7 + (i % 3) * 0.12);
  }
  for (let i = 0; i < 20; i += 1) {
    plant(lit, -10.2 + (i % 10) * 2.2, i < 10 ? -5.15 : 9.55, 0.62);
    sphere(glow, "#fff1c9", 0.07, -9 + (i % 8) * 2.4, 3.15, -4 + Math.floor(i / 8) * 3.2, 10);
  }
  for (let x = -10; x <= 10; x += 1.2) {
    for (let z = -5; z <= 9; z += 1.2) {
      box(lit, ((Math.round(x + z) & 1) === 0) ? "#f7f3ea" : "#e4d8c8", 1.1, 0.015, 1.1, x, 0.12, z);
    }
  }
  box(glow, "#ffb15a", 20, 0.04, 0.04, 0, 3.42, 10.3);

  const glass = glassMaterial(0xd5eef8, 0.2);
  const panes = [
    [8.6, 2.8, 0, 1.55, 10.22, 0],
    [6.2, 2.6, -10.95, 1.5, 2.2, Math.PI / 2],
    [6.2, 2.6, 10.95, 1.5, 2.2, Math.PI / 2],
  ];
  panes.forEach((spec) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec[0], spec[1]), glass);
    mesh.position.set(spec[2], spec[3], spec[4]);
    mesh.rotation.y = spec[5];
    mesh.raycast = function () {};
    group.add(mesh);
    mullions(lit, "#cfd6de", spec[2], spec[3], spec[4] + (spec[5] ? 0 : 0.03), spec[0], spec[1], spec[5], 7);
  });

  // Dining, patio, and garage clutter so the house reads as a lived-in home.
  box(lit, "#5c3b2a", 1.8, 0.08, 1.0, -1.2, 0.74, 4.6);
  [[-1.9, 4.6], [-0.5, 4.6], [-1.2, 4.0], [-1.2, 5.2]].forEach((p) => chair(lit, p[0], p[1], "#1d3557", "#16304f"));
  box(lit, "#f4efe6", 1.6, 0.06, 0.8, 1.6, 0.72, 12.4);
  chair(lit, 1.1, 12.4, "#e7d3b4", "#c4a574");
  chair(lit, 2.1, 12.4, "#e7d3b4", "#c4a574");
  box(lit, "#2a3138", 0.7, 1.1, 0.4, 10.2, 0.6, -7.2);
  box(lit, "#c0c6ce", 0.5, 0.08, 0.3, 10.2, 1.2, -7.2);
  for (let i = 0; i < 8; i += 1) {
    box(lit, i % 2 ? "#8d3a32" : "#1d3557", 0.18, 0.28, 0.12, 9.6 + (i % 4) * 0.22, 0.9, -6.6);
  }
  box(glow, "#fff1c9", 0.4, 0.04, 0.4, -1.2, 2.4, 4.6);

  const litMesh = merge(lit, litMaterial(), group);
  const glowMesh = merge(glow, glowMaterial(), group);

  const marble = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 16),
    new THREE.MeshStandardMaterial({
      map: marbleTexture("#f4efe6", "rgba(160,140,120,0.28)"),
      color: 0xffffff,
      metalness: 0.12,
      roughness: 0.28,
      envMapIntensity: 0.9,
    })
  );
  marble.rotation.x = -Math.PI / 2;
  marble.position.set(0, 0.145, 2.2);
  marble.receiveShadow = true;
  marble.raycast = function () {};
  group.add(marble);

  const water = new THREE.MeshStandardMaterial({
    color: 0x3d8eb0,
    metalness: 0.7,
    roughness: 0.12,
    emissive: 0x0c3048,
    emissiveIntensity: 0.2,
  });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.0), water);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(-1.2, 0.22, 13.6);
  pool.raycast = function () {};
  group.add(pool);

  // Walkway from the front door toward the tower plaza.
  const path = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.06, 22),
    new THREE.MeshLambertMaterial({ color: 0xd9d0c2 })
  );
  path.position.set(HOME_ORIGIN.x - 16, -0.02, HOME_ORIGIN.z - 18);
  path.rotation.y = 0.7;
  path.raycast = function () {};
  scene.add(path);

  function drawStatus(time, bots) {
    const ctx = statusCtx;
    ctx.fillStyle = "#0c1218";
    ctx.fillRect(0, 0, 512, 288);
    ctx.fillStyle = "#ffb15a";
    ctx.fillRect(0, 0, 512, 8);
    ctx.fillStyle = "#f7f1ea";
    ctx.font = "700 26px sans-serif";
    ctx.fillText("BOT STATUS", 20, 42);
    ctx.font = "500 16px sans-serif";
    const list = bots && bots.length ? bots : [];
    list.slice(0, 6).forEach((bot, i) => {
      const y = 72 + i * 32;
      ctx.fillStyle = "#9ad7e4";
      ctx.fillText(bot.name || bot.id, 20, y);
      ctx.fillStyle = bot.status === "Working" ? "#8ef0c0" : "#ffd592";
      ctx.fillText(bot.status || "Idle", 280, y);
      const w = 40 + ((Math.sin(time + i) * 0.5 + 0.5) * 140);
      ctx.fillStyle = "#243044";
      ctx.fillRect(280, y + 6, 180, 6);
      ctx.fillStyle = "#3ddecb";
      ctx.fillRect(280, y + 6, w, 6);
    });
    statusTex.needsUpdate = true;
  }
  drawStatus(0, []);

  function pointBlocked(x, z) {
    const lx = x - HOME_ORIGIN.x;
    const lz = z - HOME_ORIGIN.z;
    const inHouse = lx >= -10.8 && lx <= 10.8 && lz >= -5.6 && lz <= 9.9;
    const inGarage = lx >= 5.6 && lx <= 10.8 && lz >= -11.2 && lz <= -5.4;
    const inYard = lx >= -7.2 && lx <= 5.2 && lz >= 9.8 && lz <= 16.2;
    if (!inHouse && !inGarage && !inYard) return "edge";
    for (let i = 0; i < blocks.length; i += 1) {
      const b = blocks[i];
      if (lx > b.x0 - BOT_R && lx < b.x1 + BOT_R && lz > b.z0 - BOT_R && lz < b.z1 + BOT_R) return "furniture";
    }
    return "";
  }

  function setNight(amount) {
    const k = amount === true ? 1 : amount === false ? 0 : amount;
    if (glowMesh) glowMesh.material.color.setRGB(1 + k * 0.8, 1 + k * 0.5, 1 + k * 0.2);
    water.emissiveIntensity = 0.15 + k * 0.55;
    marble.material.envMapIntensity = 0.7 + k * 0.3;
  }

  function setQuality(level) {
    const high = level === "high";
    marble.material.opacity = 1;
    marble.visible = true;
    glass.opacity = high ? 0.2 : 0.32;
    water.metalness = high ? 0.7 : 0.35;
  }

  function update(time, bots) {
    pool.position.y = 0.22 + Math.sin(time * 1.3) * 0.015;
    if (Math.floor(time * 4) !== Math.floor((time - 0.05) * 4)) drawStatus(time, bots);
  }

  return {
    id: HOME_ID,
    group: group,
    origin: HOME_ORIGIN,
    pointBlocked: pointBlocked,
    setNight: setNight,
    setQuality: setQuality,
    update: update,
    gloss: marble,
    water: water,
    spawn: world(0.2, -3.6),
    view: {
      wide: { fov: 42, pos: [HOME_ORIGIN.x + 14, 7.2, HOME_ORIGIN.z - 14], target: [HOME_ORIGIN.x - 0.4, 1.15, HOME_ORIGIN.z + 1.4] },
      narrow: { fov: 52, pos: [HOME_ORIGIN.x + 11, 8.4, HOME_ORIGIN.z - 15], target: [HOME_ORIGIN.x, 1.2, HOME_ORIGIN.z + 1.2] },
    },
    rooms: {
      door: world(0.2, -3.4),
      living: world(-3.4, 1.6),
      office: world(5.4, -2.2),
      kitchen: world(6.2, 3.4),
      bedroom: world(-7.6, 5.2),
      gym: world(7.4, 5.6),
      pool: world(-1.2, 11.2),
      garage: world(8.2, -6.2),
    },
    litMesh: litMesh,
  };
}
