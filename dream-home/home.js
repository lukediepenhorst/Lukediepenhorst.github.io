import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const coarse = matchMedia("(pointer: coarse)").matches;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.getElementById("help-copy").textContent = coarse
  ? "Drag the joystick to walk. Rooms jumps you there. Night and sound are in the bar."
  : "WASD or arrows walk. Drag looks around. Scroll looks up and down. H hides this card.";

const renderer = new THREE.WebGLRenderer({ antialias: !coarse });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
document.getElementById("view").appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc5d8ea);
scene.fog = new THREE.Fog(0xc5d8ea, 28, 70);
const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.08, 90);
const hemi = new THREE.HemisphereLight(0xfff6ea, 0x8aa0b4, 0.95);
const sun = new THREE.DirectionalLight(0xfff8f0, 1.15);
sun.position.set(12, 20, 8);
scene.add(hemi, sun);
const warmLight = new THREE.PointLight(0xffb15a, 6, 16, 2);
warmLight.position.set(0, 2.6, 4);
const coolLight = new THREE.PointLight(0xc5e6ff, 4, 14, 2);
coolLight.position.set(9, 2.2, 6);
scene.add(warmLight, coolLight);
const poolWater = new THREE.Mesh(
  new THREE.CircleGeometry(2.15, 28),
  new THREE.MeshStandardMaterial({ color: 0x8ecae6, metalness: 0.72, roughness: 0.12, transparent: true, opacity: 0.92 })
);
poolWater.rotation.x = -Math.PI / 2;
poolWater.position.set(9.6, 0.34, 5.4);
const glass = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 2.2),
  new THREE.MeshStandardMaterial({ color: 0xd7eef8, metalness: 0.45, roughness: 0.08, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
);
glass.position.set(0, 1.4, 12.5);
scene.add(poolWater, glass);
for (let i = 0; i < 5; i += 1) {
  const tower = new THREE.Mesh(new THREE.BoxGeometry(3, 8 + i * 2, 3), new THREE.MeshLambertMaterial({ color: 0x8aa0b4 }));
  tower.position.set(-16 + i * 8, 4, 20);
  scene.add(tower);
}

const lit = [];
const glow = [];
const blocks = [];
function paint(geo, color) {
  const c = new THREE.Color(color);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 1) {
    arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return geo;
}
function box(list, color, w, h, d, x, y, z) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  list.push(paint(g, color));
}
function cyl(color, r, h, x, y, z) {
  const g = new THREE.CylinderGeometry(r, r, h, 10);
  g.translate(x, y, z);
  lit.push(paint(g, color));
}
function wheel(x, y, z) {
  const g = new THREE.CylinderGeometry(0.28, 0.28, 0.2, 10);
  g.rotateZ(Math.PI / 2);
  g.translate(x, y, z);
  lit.push(paint(g, "#1c1612"));
}
function solid(x0, z0, x1, z1) {
  blocks.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
}
function wall(x, z, w, d) {
  box(lit, "#f4efe6", w, 2.7, d, x, 1.35, z);
  solid(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
}

box(lit, "#e7e1d4", 32, 0.12, 36, 0, 0, -1);
wall(0, 13.2, 28, 0.2);
wall(-14, 0, 0.2, 26);
wall(14, 0, 0.2, 26);
wall(0, -16.2, 28, 0.2);
wall(-6, 11.2, 0.16, 2.4);
wall(-6, 6.4, 0.16, 3);
wall(-6, 1.4, 0.16, 2.6);
wall(6, 11.2, 0.16, 2.4);
wall(6, 6.6, 0.16, 2.2);
wall(6, 0.6, 0.16, 3.2);
wall(-10.5, -2, 5, 0.16);
wall(-3, -2, 3, 0.16);
wall(4.5, -2, 3, 0.16);
wall(11.2, -2, 3.2, 0.16);
wall(-9, -9, 8, 0.16);
wall(3, -9, 6, 0.16);
wall(11, -9, 4, 0.16);

[-2.2, 2.2].forEach((x) => cyl("#f7f3ea", 0.28, 5.2, x, 2.6, 10.2));
box(lit, "#f7f3ea", 8, 0.1, 3.2, 0, 2.7, 6.2);
function sofa(color, x, z, w) {
  box(lit, color, w, 0.32, 0.85, x, 0.28, z);
  box(lit, color, w, 0.45, 0.18, x, 0.52, z - 0.34);
  cyl(color, 0.18, 0.45, x - w / 2, 0.32, z);
  cyl(color, 0.18, 0.45, x + w / 2, 0.32, z);
  const cushion = new THREE.SphereGeometry(0.18, 10, 8);
  cushion.scale(1.4, 0.55, 0.9);
  cushion.translate(x, 0.5, z + 0.05);
  lit.push(paint(cushion, "#f4efe6"));
}
sofa("#1d3557", 0, 3.2, 3.2);
sofa("#c4554a", -2.6, 4.6, 2.2);
sofa("#c4554a", 2.6, 4.6, 2.2);
box(lit, "#6b2d3c", 6, 0.03, 3.6, 0, 0.1, 3.6);
box(lit, "#e7d3b4", 1.4, 0.08, 0.7, 0, 0.36, 4.6);
solid(-1.8, 2.6, 1.8, 3.9);
box(lit, "#f7f3ea", 3.2, 0.9, 1.1, -10, 0.5, 2.2);
box(glow, "#fff1c9", 2.2, 0.04, 0.7, -10, 0.98, 2.2);
[-11.2, -10, -8.8].forEach((x) => cyl("#1c1612", 0.16, 0.7, x, 0.4, 3.1));
solid(-11.7, 1.6, -8.3, 2.8);
box(lit, "#2c313a", 0.7, 1.4, 0.6, -12.4, 0.75, 4.4);
box(lit, "#10161e", 4.2, 1.5, 0.12, -10.2, 1.3, -7.4);
for (let r = 0; r < 3; r += 1) {
  for (let c = 0; c < 4; c += 1) box(lit, "#1c2430", 0.7, 0.45, 0.6, -11.4 + c * 0.85, 0.3, -5.6 + r * 0.9);
}
box(lit, "#10161e", 1.8, 0.7, 0.6, 0, 0.45, -6.2);
box(glow, "#7ee0ff", 1.5, 0.4, 0.04, 0, 0.85, -6.5);
box(lit, "#3d7a45", 1.1, 0.5, 1.4, 9.2, 0.35, -5.4);
box(lit, "#2c313a", 0.5, 1.2, 0.4, 11.4, 0.7, -6.2);
box(lit, "#7eb8d4", 5.2, 0.18, 3.4, 9.6, 0.16, 5.4);
box(glow, "#d5f1ff", 4.6, 0.02, 2.8, 9.6, 0.28, 5.4);
box(lit, "#e7d3b4", 0.7, 0.22, 1.5, 7.2, 0.2, 5.4);
solid(7, 3.6, 12.2, 7.2);
function car(x, z, body, glass) {
  box(lit, body, 1.9, 0.4, 4.2, x, 0.45, z);
  box(lit, glass, 1.2, 0.35, 1.6, x, 0.8, z + 0.2);
  wheel(x - 0.85, 0.28, z - 1.3);
  wheel(x + 0.85, 0.28, z - 1.3);
  wheel(x - 0.85, 0.28, z + 1.3);
  wheel(x + 0.85, 0.28, z + 1.3);
  solid(x - 1.1, z - 2.2, x + 1.1, z + 2.2);
}
car(-11.2, 10.2, "#c0392b", "#1c2836");
car(-8.4, 10.2, "#f4efe6", "#1c2836");
car(-11.2, 7.2, "#1d3557", "#9ad7e4");
box(lit, "#f7f3ea", 2.4, 0.4, 3.2, 1.2, 0.3, -12.4);
box(lit, "#5c3b2a", 1.5, 0.5, 2, 3.4, 0.4, -12.6);
box(lit, "#6b2d3c", 3.2, 0.03, 2.4, 1.4, 0.12, -12.4);
[-12, -10, 10, 12].forEach((x) => cyl("#2f6f4e", 0.35, 0.8, x, 0.5, 12.2));
box(lit, "#e7d3b4", 1.5, 0.2, 0.6, 4, 0.2, 11.4);
box(lit, "#e7d3b4", 1.5, 0.2, 0.6, 7.2, 0.2, 11.4);
for (let i = -2; i <= 2; i += 1) box(glow, "#ffb15a", 0.4, 0.05, 0.4, i * 2.2, 2.4, 4);

const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0x8aa0b4 }), 18);
const dummy = new THREE.Object3D();
for (let i = 0; i < 18; i += 1) {
  const h = 6 + (i % 5) * 3;
  dummy.position.set(-20 + (i % 9) * 5, h / 2, 22 + Math.floor(i / 9) * 4);
  dummy.scale.set(2.2, h, 2.2);
  dummy.updateMatrix();
  city.setMatrixAt(i, dummy.matrix);
}
city.raycast = function () {};
scene.add(city);
scene.add(new THREE.Mesh(mergeGeometries(lit, false), new THREE.MeshLambertMaterial({ vertexColors: true })));
if (glow.length) {
  const lights = new THREE.Mesh(mergeGeometries(glow, false), new THREE.MeshBasicMaterial({ vertexColors: true }));
  lights.raycast = function () {};
  scene.add(lights);
}
scene.children[scene.children.length - (glow.length ? 2 : 1)].raycast = function () {};

const rooms = [
  { name: "Entry", x: 0, z: 10.2 },
  { name: "Living", x: 0, z: 6.2 },
  { name: "Kitchen", x: -10, z: 3.8 },
  { name: "Theater", x: -10, z: -5 },
  { name: "Gaming", x: 0, z: -5.5 },
  { name: "Gym", x: 9, z: -5 },
  { name: "Pool", x: 9.4, z: 8.4 },
  { name: "Garage", x: -9.8, z: 9.6 },
  { name: "Suite", x: 1, z: -13 },
  { name: "Rooftop", x: 5.5, z: 12 },
];
const menu = document.getElementById("rooms");
rooms.forEach((room) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = room.name;
  button.addEventListener("click", () => { pos.x = room.x; pos.z = room.z; menu.hidden = true; });
  menu.appendChild(button);
});
document.getElementById("menu-btn").addEventListener("click", () => { menu.hidden = !menu.hidden; });
function blocked(x, z) {
  if (x < -13.4 || x > 13.4 || z < -15.6 || z > 12.8) return true;
  return blocks.some((b) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1);
}
let night = false;
document.getElementById("night").addEventListener("click", () => {
  night = !night;
  const sky = night ? 0x071018 : 0xc5d8ea;
  scene.background.set(sky);
  scene.fog.color.set(sky);
  hemi.intensity = night ? 0.28 : 0.95;
  sun.intensity = night ? 0.12 : 1.15;
  document.getElementById("night").textContent = night ? "Day" : "Night";
});
let audioCtx = null;
let muted = true;
const notes = [196, 247, 294, 330, 392, 330];
function unlock() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || reduce) return;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === "suspended") audioCtx.resume();
}
document.getElementById("mute").addEventListener("click", () => {
  unlock();
  muted = !muted;
  document.getElementById("mute").textContent = muted ? "Sound off" : "Sound on";
  document.getElementById("mute").setAttribute("aria-pressed", muted ? "true" : "false");
});
document.getElementById("go").addEventListener("click", () => {
  unlock();
  document.getElementById("help").hidden = true;
});
if (reduce) document.getElementById("help").hidden = true;
const pos = { x: 0, z: 10.2, yaw: Math.PI, pitch: -0.05 };
const keys = {};
const joy = { x: 0, y: 0 };
addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.key === "h" || e.key === "H" || e.key === "?") document.getElementById("help").hidden = !document.getElementById("help").hidden;
});
addEventListener("keyup", (e) => { keys[e.code] = false; });
let drag = null;
renderer.domElement.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  pos.yaw -= (e.clientX - drag.x) * 0.005;
  pos.pitch = Math.max(-0.6, Math.min(0.7, pos.pitch - (e.clientY - drag.y) * 0.004));
  drag.x = e.clientX;
  drag.y = e.clientY;
});
addEventListener("pointerup", () => { drag = null; });
renderer.domElement.addEventListener("wheel", (e) => {
  pos.pitch = Math.max(-0.6, Math.min(0.7, pos.pitch - Math.sign(e.deltaY) * 0.05));
}, { passive: true });
const stick = document.getElementById("stick");
const knob = document.getElementById("knob");
if (coarse) stick.hidden = false;
function joyAt(e) {
  const r = stick.getBoundingClientRect();
  let x = (e.clientX - r.left - r.width / 2) / 36;
  let y = -((e.clientY - r.top - r.height / 2) / 36);
  const len = Math.hypot(x, y) || 1;
  if (len > 1) { x /= len; y /= len; }
  joy.x = x; joy.y = y;
  knob.style.transform = "translate(" + (x * 22) + "px," + (-y * 22) + "px)";
}
stick.addEventListener("pointerdown", (e) => { stick.setPointerCapture(e.pointerId); joyAt(e); });
stick.addEventListener("pointermove", (e) => { if (stick.hasPointerCapture(e.pointerId)) joyAt(e); });
stick.addEventListener("pointerup", () => { joy.x = 0; joy.y = 0; knob.style.transform = ""; });
let quality = "high";
let slow = 0;
let musicT = 0;
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (!reduce && dt > 0.045) slow += dt;
  else slow = Math.max(0, slow - dt);
  if (quality === "high" && slow > 1.4) {
    quality = "low";
    renderer.setPixelRatio(1);
    scene.fog.near = 16;
    scene.fog.far = 46;
  }
  let ix = joy.x;
  let iz = joy.y;
  if (keys.KeyA || keys.ArrowLeft) ix -= 1;
  if (keys.KeyD || keys.ArrowRight) ix += 1;
  if (keys.KeyW || keys.ArrowUp) iz += 1;
  if (keys.KeyS || keys.ArrowDown) iz -= 1;
  const fx = Math.sin(pos.yaw);
  const fz = Math.cos(pos.yaw);
  const mx = fx * iz + fz * ix;
  const mz = fz * iz - fx * ix;
  const len = Math.hypot(mx, mz);
  if (len > 0.05 && document.getElementById("help").hidden) {
    const step = Math.min(3 * dt, 0.4);
    const nx = pos.x + (mx / len) * step;
    const nz = pos.z + (mz / len) * step;
    if (!blocked(nx, nz)) { pos.x = nx; pos.z = nz; }
    else if (!blocked(nx, pos.z)) pos.x = nx;
    else if (!blocked(pos.x, nz)) pos.z = nz;
  }
  if (!muted && !reduce && audioCtx) {
    musicT += dt;
    if (musicT > 0.85) {
      musicT = 0;
      const o = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      o.frequency.value = notes[Math.floor(clock.elapsedTime / 0.85) % notes.length];
      gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
      o.connect(gain);
      gain.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + 0.42);
    }
  }
  poolWater.position.y = 0.34 + Math.sin(clock.elapsedTime * 1.3) * 0.02;
  const cp = Math.cos(pos.pitch);
  camera.position.set(pos.x, 1.6, pos.z);
  camera.lookAt(pos.x + Math.sin(pos.yaw) * cp, 1.6 + Math.sin(pos.pitch), pos.z + Math.cos(pos.yaw) * cp);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
frame();
