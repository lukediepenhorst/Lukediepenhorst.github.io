import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/*
  Shared builders for Bot HQ.

  Furniture and architecture are painted into vertex colors, then merged
  so a floor stays a handful of draw calls even when the triangle count
  climbs past thirty thousand.
*/

export function paint(geo, color) {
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

export function put(list, geo, color, x, y, z, rotY, rotX) {
  if (rotX) geo.rotateX(rotX);
  if (rotY) geo.rotateY(rotY);
  geo.translate(x, y, z);
  list.push(paint(geo, color));
  return geo;
}

export function box(list, color, w, h, d, x, y, z, rotY) {
  put(list, new THREE.BoxGeometry(w, h, d), color, x, y, z, rotY);
}

export function cyl(list, color, rTop, rBot, h, x, y, z, seg, rotY) {
  put(list, new THREE.CylinderGeometry(rTop, rBot, h, seg || 16), color, x, y, z, rotY);
}

export function sphere(list, color, r, x, y, z, seg) {
  put(list, new THREE.SphereGeometry(r, seg || 12, Math.max(6, (seg || 12) - 4)), color, x, y, z);
}

export function torus(list, color, radius, tube, x, y, z, rotX, rotY) {
  const g = new THREE.TorusGeometry(radius, tube, 10, 22);
  if (rotX) g.rotateX(rotX);
  put(list, g, color, x, y, z, rotY);
}

export function plane(list, color, w, h, x, y, z, rotY) {
  put(list, new THREE.PlaneGeometry(w, h), color, x, y, z, rotY);
}

export function merge(list, material, parent) {
  if (!list.length) return null;
  const geo = mergeGeometries(list, false);
  list.forEach((g) => g.dispose());
  const mesh = new THREE.Mesh(geo, material);
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  mesh.raycast = function () {};
  parent.add(mesh);
  return mesh;
}

export function litMaterial() {
  return new THREE.MeshLambertMaterial({ vertexColors: true });
}

export function glowMaterial() {
  return new THREE.MeshBasicMaterial({ vertexColors: true });
}

export function glassMaterial(color, opacity) {
  return new THREE.MeshStandardMaterial({
    color: color || 0xcfe8f4,
    metalness: 0.08,
    roughness: 0.08,
    transparent: true,
    opacity: opacity == null ? 0.22 : opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
    envMapIntensity: 1.1,
  });
}

export function marbleTexture(base, vein) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = base || "#f3eee6";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = vein || "rgba(170, 150, 130, 0.35)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 18; i += 1) {
    ctx.beginPath();
    ctx.moveTo(Math.random() * 256, 0);
    for (let y = 0; y < 256; y += 16) {
      ctx.lineTo(Math.random() * 256, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = 4;
  return tex;
}

export function woodTexture(base, grain) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = base || "#8a5a38";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = grain || "rgba(40, 22, 12, 0.28)";
  for (let y = 0; y < 128; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y + Math.sin(y) * 1.4);
    ctx.lineTo(128, y + Math.cos(y * 0.4) * 1.6);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function signTexture(lines, bg, fg, accent) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = bg || "#12161c";
  ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = accent || "#ffb15a";
  ctx.fillRect(0, 0, 1024, 10);
  ctx.fillRect(0, 246, 1024, 10);
  ctx.fillStyle = fg || "#f7f1ea";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  (lines || []).forEach((line, i) => {
    ctx.font = i === 0 ? "700 72px Outfit, sans-serif" : "500 36px Outfit, sans-serif";
    ctx.fillText(line, 512, 90 + i * 70);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function addSign(parent, lines, w, h, x, y, z, rotY, bg, fg, accent) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: signTexture(lines, bg, fg, accent) })
  );
  mesh.position.set(x, y, z);
  if (rotY) mesh.rotation.y = rotY;
  mesh.raycast = function () {};
  parent.add(mesh);
  return mesh;
}

export function chair(lit, x, z, seat, back, face) {
  const rot = face || 0;
  box(lit, seat, 0.48, 0.08, 0.48, x, 0.44, z, rot);
  box(lit, back, 0.48, 0.46, 0.08, x + Math.sin(rot) * 0.2, 0.7, z + Math.cos(rot) * 0.2, rot);
  cyl(lit, "#2a3038", 0.03, 0.03, 0.4, x - 0.16, 0.2, z - 0.16, 8);
  cyl(lit, "#2a3038", 0.03, 0.03, 0.4, x + 0.16, 0.2, z - 0.16, 8);
  cyl(lit, "#2a3038", 0.03, 0.03, 0.4, x - 0.16, 0.2, z + 0.16, 8);
  cyl(lit, "#2a3038", 0.03, 0.03, 0.4, x + 0.16, 0.2, z + 0.16, 8);
}

export function plant(lit, x, z, scale) {
  const s = scale || 1;
  cyl(lit, "#6b4a32", 0.16 * s, 0.13 * s, 0.3 * s, x, 0.16 * s, z, 12);
  sphere(lit, "#2f6f4e", 0.3 * s, x, 0.46 * s, z, 12);
  sphere(lit, "#3d8a52", 0.2 * s, x + 0.12 * s, 0.56 * s, z + 0.04 * s, 10);
  sphere(lit, "#245c3c", 0.16 * s, x - 0.1 * s, 0.52 * s, z - 0.06 * s, 10);
}

export function sofa(lit, x, z, w, color, back) {
  box(lit, color, w, 0.28, 0.78, x, 0.28, z);
  box(lit, back || color, w, 0.42, 0.14, x, 0.56, z - 0.34);
  box(lit, back || color, 0.14, 0.32, 0.78, x - w / 2 + 0.07, 0.42, z);
  box(lit, back || color, 0.14, 0.32, 0.78, x + w / 2 - 0.07, 0.42, z);
  sphere(lit, "#f4efe6", 0.12, x - w * 0.22, 0.5, z + 0.08, 10);
  sphere(lit, "#e7d3b4", 0.12, x + w * 0.18, 0.5, z + 0.1, 10);
}

export function column(lit, glow, x, z, h, stone, accent) {
  const height = h || 3.2;
  cyl(lit, stone || "#f4efe6", 0.22, 0.28, height, x, height / 2, z, 18);
  cyl(lit, accent || "#d4b483", 0.34, 0.34, 0.1, x, 0.08, z, 16);
  cyl(lit, accent || "#d4b483", 0.32, 0.32, 0.1, x, height, z, 16);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    box(lit, stone || "#efe8dc", 0.04, height - 0.3, 0.04, x + Math.cos(a) * 0.24, height / 2, z + Math.sin(a) * 0.24);
  }
  if (glow) torus(glow, accent || "#ffb15a", 0.3, 0.02, x, height * 0.55, z, Math.PI / 2);
}

export function cofferedCeiling(lit, glow, color, trim, y, x0, x1, z0, z1, step) {
  const s = step || 1.6;
  // Open coffers only. A solid ceiling slab would hide the floor from the overhead camera.
  for (let x = x0 + s / 2; x < x1; x += s) {
    for (let z = z0 + s / 2; z < z1; z += s) {
      box(lit, trim, s - 0.12, 0.06, 0.08, x, y - 0.06, z - s / 2 + 0.08);
      box(lit, trim, s - 0.12, 0.06, 0.08, x, y - 0.06, z + s / 2 - 0.08);
      box(lit, trim, 0.08, 0.06, s - 0.12, x - s / 2 + 0.08, y - 0.06, z);
      box(lit, trim, 0.08, 0.06, s - 0.12, x + s / 2 - 0.08, y - 0.06, z);
      if (glow) box(glow, "#fff4dc", 0.18, 0.03, 0.18, x, y - 0.1, z);
    }
  }
}

export function mullions(lit, color, x, y, z, w, h, rotY, count) {
  const n = count || 8;
  for (let i = 0; i <= n; i += 1) {
    const t = -w / 2 + (i / n) * w;
    const px = x + Math.cos(rotY || 0) * t;
    const pz = z - Math.sin(rotY || 0) * t;
    box(lit, color, 0.05, h, 0.05, px, y, pz, rotY);
  }
  box(lit, color, w, 0.05, 0.05, x, y + h / 2, z, rotY);
  box(lit, color, w, 0.05, 0.05, x, y - h / 2, z, rotY);
}

export function books(lit, x, z, shelves, rotY) {
  box(lit, "#5c3b2a", 1.55, 1.85, 0.3, x, 0.95, z, rotY);
  for (let shelf = 0; shelf < (shelves || 5); shelf += 1) {
    const y = 0.28 + shelf * 0.32;
    for (let b = 0; b < 9; b += 1) {
      const hue = b % 3 === 0 ? "#8d3a32" : b % 3 === 1 ? "#1d3557" : "#c4a574";
      box(lit, hue, 0.08, 0.22, 0.16, x - 0.62 + b * 0.15, y, z + 0.04, rotY);
    }
  }
}

export function countTriangles(root) {
  let tris = 0;
  root.traverse((obj) => {
    if (!obj.isMesh && !obj.isInstancedMesh) return;
    const geo = obj.geometry;
    if (!geo) return;
    const index = geo.index;
    const pos = geo.attributes.position;
    const n = index ? index.count / 3 : pos ? pos.count / 3 : 0;
    const copies = obj.isInstancedMesh ? obj.count : 1;
    tris += n * copies;
  });
  return Math.round(tris);
}
