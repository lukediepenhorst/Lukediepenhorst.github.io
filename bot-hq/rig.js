import * as THREE from "three";

/*
  Shared rounded parts for the nine bots.

  One geometry set is built once. Each bot gets its own materials tinted
  with its role color, a hover ring, a torso, a head with an emissive
  face screen, arms, and simple hands. The low tier hides the hands and
  the second hover ring so the phone draws less.
*/

const cache = {};

function capsule(radius, length, segs) {
  return new THREE.CapsuleGeometry(radius, Math.max(0.02, length), 4, segs || 8);
}

export function sharedParts() {
  if (cache.ready) return cache;
  cache.torso = capsule(0.16, 0.34, 10);
  cache.head = new THREE.SphereGeometry(0.15, 16, 12);
  cache.neck = new THREE.CylinderGeometry(0.05, 0.07, 0.08, 8);
  cache.thigh = capsule(0.05, 0.22, 8);
  cache.shin = capsule(0.042, 0.2, 8);
  cache.upper = capsule(0.042, 0.18, 8);
  cache.fore = capsule(0.036, 0.16, 8);
  cache.hand = new THREE.SphereGeometry(0.045, 10, 8);
  cache.hover = new THREE.TorusGeometry(0.2, 0.028, 8, 20);
  cache.puck = new THREE.CylinderGeometry(0.11, 0.13, 0.06, 12);
  cache.screen = new THREE.PlaneGeometry(0.16, 0.09);
  cache.visor = new THREE.BoxGeometry(0.17, 0.1, 0.02);
  cache.ready = true;
  return cache;
}

export function faceTexture(accent) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  function draw(blink, talk) {
    ctx.fillStyle = "#071018";
    ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 128, 3);
    const eyeH = blink ? 2 : 14;
    const eyeY = blink ? 28 : 18;
    ctx.fillStyle = "#e9fbff";
    ctx.fillRect(28, eyeY, 18, eyeH);
    ctx.fillRect(82, eyeY, 18, eyeH);
    ctx.fillStyle = accent;
    ctx.fillRect(34, blink ? 28 : 22, 6, blink ? 2 : 6);
    ctx.fillRect(88, blink ? 28 : 22, 6, blink ? 2 : 6);
    ctx.fillStyle = talk ? "#ffffff" : accent;
    ctx.fillRect(48, talk ? 44 : 48, 32, talk ? 8 : 3);
  }
  draw(false, false);
  return {
    canvas: canvas,
    ctx: ctx,
    tex: tex,
    draw: function (blink, talk) {
      draw(blink, talk);
      tex.needsUpdate = true;
    },
  };
}

export function makeMaterials(accent) {
  const body = new THREE.MeshLambertMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.18,
  });
  const dark = new THREE.MeshLambertMaterial({
    color: 0x14181f,
    emissive: 0x0a0c10,
    emissiveIntensity: 0.2,
  });
  const metal = new THREE.MeshStandardMaterial({
    color: 0xd5dde6,
    metalness: 0.65,
    roughness: 0.28,
  });
  const face = faceTexture(accent);
  const screen = new THREE.MeshBasicMaterial({ map: face.tex });
  const glow = new THREE.MeshBasicMaterial({ color: accent });
  return { body: body, dark: dark, metal: metal, screen: screen, glow: glow, face: face };
}

export function addHover(parent, mats) {
  const parts = sharedParts();
  const rig = new THREE.Group();
  rig.name = "hover";
  const puck = new THREE.Mesh(parts.puck, mats.dark);
  puck.position.y = 0.06;
  puck.raycast = function () {};
  const ring = new THREE.Mesh(parts.hover, mats.glow);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.05;
  ring.raycast = function () {};
  const ring2 = new THREE.Mesh(parts.hover, mats.metal);
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = 0.09;
  ring2.scale.setScalar(0.72);
  ring2.raycast = function () {};
  ring2.name = "hover-extra";
  rig.add(puck, ring, ring2);
  parent.add(rig);
  return rig;
}

export function addHead(parent, mats, y) {
  const parts = sharedParts();
  const head = new THREE.Group();
  head.position.y = y;
  const shell = new THREE.Mesh(parts.head, mats.dark);
  shell.raycast = function () {};
  const neck = new THREE.Mesh(parts.neck, mats.metal);
  neck.position.y = -0.16;
  neck.raycast = function () {};
  const visor = new THREE.Mesh(parts.visor, mats.body);
  visor.position.set(0, 0.01, 0.1);
  visor.raycast = function () {};
  const screen = new THREE.Mesh(parts.screen, mats.screen);
  screen.position.set(0, 0.01, 0.12);
  screen.raycast = function () {};
  head.add(shell, neck, visor, screen);
  parent.add(head);
  return { head: head, screen: screen, face: mats.face };
}

export function limbMesh(kind, material) {
  const parts = sharedParts();
  const mesh = new THREE.Mesh(parts[kind] || parts.fore, material);
  mesh.raycast = function () {};
  mesh.position.y = -0.12;
  return mesh;
}

export function handMesh(material) {
  const mesh = new THREE.Mesh(sharedParts().hand, material);
  mesh.raycast = function () {};
  mesh.name = "hand-extra";
  return mesh;
}
