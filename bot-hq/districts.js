import * as THREE from "three";
import { box, cyl, plant, sphere, torus } from "./kit.js";

/*
  Signature centerpieces. Each floor keeps its own palette and props.
*/

export function addDistrict(kind, lit, glow) {
  if (kind === "lobby") buildLobby(lit, glow);
  else if (kind === "sales") buildSales(lit, glow);
  else if (kind === "lab") buildLab(lit, glow);
  else buildPent(lit, glow);
}

function buildLobby(lit, glow) {
  const brass = "#e0b15a";
  const stone = "#f4efe6";
  [-7.2, -3.6, 0, 3.6, 7.2].forEach((x, i) => {
    cyl(lit, stone, 0.2, 0.26, 4.8, x, 2.4, -2.6, 18);
    cyl(lit, brass, 0.32, 0.32, 0.12, x, 4.75, -2.6, 16);
    torus(glow, brass, 0.34, 0.025, x, 1.4 + (i % 2) * 0.5, -2.6, Math.PI / 2);
  });
  for (let i = 0; i < 8; i += 1) {
    const x = -7 + i * 2;
    box(lit, i % 2 ? "#1d3557" : "#8d3a32", 1.2, 1.6, 0.06, x, 2.1, -7.55);
    box(glow, i % 2 ? "#ffb15a" : "#7ee0ff", 0.95, 1.2, 0.02, x, 2.1, -7.5);
  }
  cyl(lit, "#d9d3c6", 1.35, 1.45, 0.32, 3.6, 0.22, -4.4, 24);
  cyl(glow, "#9ad7e4", 0.85, 0.85, 0.08, 3.6, 0.42, -4.4, 22);
  sphere(glow, "#e7f6ff", 0.22, 3.6, 0.72, -4.4, 12);
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    sphere(lit, "#2f6f4e", 0.16, 3.6 + Math.cos(a) * 1.55, 0.48, -4.4 + Math.sin(a) * 1.55, 10);
  }
}

function buildSales(lit, glow) {
  const teal = "#3ddecb";
  box(lit, "#071018", 4.2, 2.1, 0.08, -1.2, 1.7, -7.55);
  for (let i = 0; i < 9; i += 1) {
    box(glow, i % 2 ? "#ffb15a" : teal, 0.28, 0.18 + (i % 5) * 0.16, 0.02, -2.8 + i * 0.4, 1.2, -7.48);
  }
  cyl(lit, "#c9a227", 0.22, 0.26, 0.1, 2.4, 1.08, 10.4, 14);
  cyl(lit, "#8a6a12", 0.06, 0.06, 0.16, 2.4, 0.94, 10.4, 10);
  torus(glow, teal, 1.1, 0.03, 0, 2.2, 1.2, Math.PI / 2);
}

function buildLab(lit, glow) {
  const cyan = "#7ee0ff";
  torus(glow, cyan, 0.85, 0.03, 5.8, 1.25, -4.2, Math.PI / 2);
  torus(glow, cyan, 0.55, 0.025, 5.8, 1.25, -4.2, 0);
  cyl(lit, "#2c313a", 0.08, 0.08, 1.1, 5.2, 1.3, 2.4, 10);
  box(lit, "#ffb15a", 0.45, 0.08, 0.45, 5.55, 1.7, 2.4);
  for (let i = 0; i < 6; i += 1) {
    box(lit, "#141a22", 0.55, 1.85, 0.42, 8.5, 0.98, -1.6 + i * 0.7);
    for (let n = 0; n < 6; n += 1) {
      box(glow, n % 2 ? cyan : "#ffb15a", 0.08, 0.05, 0.02, 8.22, 0.35 + n * 0.26, -1.6 + i * 0.7);
    }
  }
}

function buildPent(lit, glow) {
  const amber = "#ffb15a";
  box(lit, "#1d3557", 3.2, 0.38, 1.0, -1.2, 0.3, 0.4);
  box(lit, "#16304f", 3.2, 0.48, 0.14, -1.2, 0.58, 0.0);
  sphere(lit, "#f4efe6", 0.16, -0.4, 0.52, 0.55, 10);
  box(lit, "#2a241c", 2.4, 1.2, 0.32, 3.4, 0.75, -6.5);
  for (let i = 0; i < 6; i += 1) {
    box(glow, i % 2 ? amber : "#fff1c9", 0.18, 0.12, 0.02, 2.6 + i * 0.28, 0.42 + (i % 3) * 0.18, -6.3);
  }
  cyl(lit, "#7eb8d4", 1.8, 1.8, 0.16, -6.2, 0.16, 6.4, 24);
  cyl(glow, "#d7f4ff", 1.45, 1.45, 0.04, -6.2, 0.28, 6.4, 22);
  plant(lit, 8.2, 5.4, 1.1);
}

export function districtSpin(group, time) {
  const spin = group.getObjectByName("district-spin");
  if (spin) spin.rotation.y = time * 0.6;
}
