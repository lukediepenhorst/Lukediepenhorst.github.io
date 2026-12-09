import * as THREE from "three";

/*
  Signature tech for the floors that are not 42.

  Each builder uses its own palette and its own props. The lobby is a brass
  atrium, sales is a teal trading floor, the lab is a cyan workshop, and the
  penthouse is warm amber. Geometry is merged into the floor's lit and glow
  lists so it does not add a draw call per prop.
*/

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

function put(list, geo, color, x, y, z, rotY) {
  if (rotY) geo.rotateY(rotY);
  geo.translate(x, y, z);
  list.push(paint(geo, color));
}

function ring(list, color, radius, tube, x, y, z) {
  put(list, new THREE.TorusGeometry(radius, tube, 8, 18), color, x, y, z, Math.PI / 2);
}

function holo(glow, color, x, y, z, h) {
  put(glow, new THREE.CylinderGeometry(0.35, 0.35, h || 1.2, 12, 1, true), color, x, y, z);
  put(glow, new THREE.RingGeometry(0.2, 0.48, 16), color, x, y + 0.7, z);
}

export function addDistrict(kind, lit, glow) {
  if (kind === "lobby") buildLobby(lit, glow);
  else if (kind === "sales") buildSales(lit, glow);
  else if (kind === "lab") buildLab(lit, glow);
  else buildPent(lit, glow);
}

function buildLobby(lit, glow) {
  const brass = "#e0b15a";
  const stone = "#f4efe6";
  [-6.4, -2.2, 2.4, 6.6].forEach((x, i) => {
    put(lit, new THREE.CylinderGeometry(0.18, 0.22, 4.4, 12), stone, x, 2.2, -2.4);
    put(lit, new THREE.CylinderGeometry(0.28, 0.28, 0.12, 12), brass, x, 4.4, -2.4);
    ring(glow, brass, 0.32, 0.03, x, 1.2 + (i % 2) * 0.4, -2.4);
  });
  for (let i = 0; i < 6; i += 1) {
    const x = -5 + i * 2;
    put(lit, new THREE.BoxGeometry(1.1, 1.4, 0.06), i % 2 ? "#1d3557" : "#8d3a32", x, 1.6, -7.55);
    put(glow, new THREE.PlaneGeometry(0.9, 1.05), i % 2 ? "#ffb15a" : "#7ee0ff", x, 1.6, -7.5);
  }
  put(lit, new THREE.CylinderGeometry(1.15, 1.25, 0.28, 20), "#d9d3c6", 3.8, 0.2, -4.2);
  put(glow, new THREE.CircleGeometry(0.7, 18), "#9ad7e4", 3.8, 0.38, -4.2);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    put(lit, new THREE.SphereGeometry(0.16, 8, 6), "#2f6f4e", 3.8 + Math.cos(a) * 1.35, 0.45, -4.2 + Math.sin(a) * 1.35);
  }
  [-7.5, -6.2, 6.4, 7.6].forEach((x) => {
    put(lit, new THREE.BoxGeometry(0.9, 0.45, 0.9), "#1c1612", x, 0.35, 6.6);
    put(glow, new THREE.BoxGeometry(0.7, 0.04, 0.04), brass, x, 0.62, 6.6);
  });
}

function buildSales(lit, glow) {
  const teal = "#3ddecb";
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 6; c += 1) {
      const x = -6.2 + c * 1.7;
      const z = -3.6 + r * 1.45;
      put(lit, new THREE.BoxGeometry(1.15, 0.05, 0.62), "#121820", x, 0.76, z);
      put(glow, new THREE.PlaneGeometry(0.42, 0.26), teal, x - 0.22, 1.05, z - 0.2);
      put(glow, new THREE.PlaneGeometry(0.42, 0.26), "#7ee0ff", x + 0.22, 1.05, z - 0.2);
      put(lit, new THREE.BoxGeometry(0.08, 0.22, 0.08), "#0c1016", x, 0.95, z - 0.2);
    }
  }
  put(lit, new THREE.BoxGeometry(3.4, 1.7, 0.08), "#071018", -1.2, 1.5, -7.55);
  for (let i = 0; i < 7; i += 1) {
    put(glow, new THREE.BoxGeometry(0.28, 0.15 + (i % 4) * 0.18, 0.02), i % 2 ? "#ffb15a" : teal, -2.4 + i * 0.38, 1.15, -7.48);
  }
  [6.6, 8.1].forEach((x) => {
    put(lit, new THREE.BoxGeometry(0.08, 2.1, 1.1), "#10161e", x, 1.1, 8.8);
    put(glow, new THREE.PlaneGeometry(0.7, 0.9), teal, x, 1.25, 8.2);
  });
  put(lit, new THREE.CylinderGeometry(0.2, 0.22, 0.08, 12), "#e0b15a", 2.2, 1.05, 10.2);
}

function buildLab(lit, glow) {
  const cyan = "#7ee0ff";
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      const x = -6.6 + c * 2.2;
      const z = -3.2 + r * 2.1;
      put(lit, new THREE.BoxGeometry(1.7, 0.08, 0.7), "#f4f7f8", x, 0.8, z);
      put(glow, new THREE.BoxGeometry(1.2, 0.02, 0.08), cyan, x, 0.86, z);
      for (let t = 0; t < 3; t += 1) {
        put(lit, new THREE.BoxGeometry(0.08, 0.05, 0.22), t % 2 ? "#ffb15a" : "#2c313a", x - 0.4 + t * 0.28, 0.9, z);
      }
    }
  }
  [-1.2, 0.4, 2].forEach((z, i) => {
    put(lit, new THREE.BoxGeometry(0.55, 1.7, 0.4), "#141a22", 8.4, 0.9, z);
    for (let n = 0; n < 5; n += 1) put(glow, new THREE.BoxGeometry(0.08, 0.05, 0.02), n % 2 ? cyan : "#ffb15a", 8.15, 0.35 + n * 0.28, z);
    if (i === 0) ring(glow, cyan, 0.4, 0.02, 6.2, 1.3, z);
  });
  put(glow, new THREE.TorusGeometry(0.7, 0.03, 8, 24), cyan, 6.2, 1.15, -4.4);
  put(lit, new THREE.CylinderGeometry(0.08, 0.08, 0.9, 8), "#2c313a", 5.2, 1.2, 2.2);
  put(lit, new THREE.BoxGeometry(0.4, 0.08, 0.4), "#ffb15a", 5.6, 1.55, 2.2);
}

function buildPent(lit, glow) {
  const amber = "#ffb15a";
  put(lit, new THREE.BoxGeometry(2.8, 0.36, 0.9), "#1d3557", -1.4, 0.28, 0.2);
  put(lit, new THREE.BoxGeometry(2.8, 0.45, 0.14), "#16304f", -1.4, 0.55, -0.2);
  put(lit, new THREE.SphereGeometry(0.16, 10, 8), "#f4efe6", -0.6, 0.5, 0.35);
  put(lit, new THREE.BoxGeometry(2.2, 1.1, 0.28), "#2a241c", 3.2, 0.7, -6.4);
  for (let i = 0; i < 5; i += 1) {
    put(glow, new THREE.BoxGeometry(0.18, 0.12, 0.02), i % 2 ? amber : "#fff1c9", 2.5 + i * 0.28, 0.4 + (i % 3) * 0.18, -6.2);
  }
  put(lit, new THREE.BoxGeometry(2.2, 0.9, 0.7), "#f7f3ea", -6.2, 0.5, 1.4);
  [-7.2, -6.2, -5.2].forEach((x) => put(lit, new THREE.CylinderGeometry(0.14, 0.14, 0.6, 10), "#1c1612", x, 0.4, 2.1));
  put(glow, new THREE.PlaneGeometry(1.2, 0.45), amber, -6.2, 1.15, 1.8);
  put(lit, new THREE.CylinderGeometry(1.6, 1.6, 0.16, 20), "#7eb8d4", -6.2, 0.16, 6.2);
  put(glow, new THREE.CircleGeometry(1.3, 20), "#d7f4ff", -6.2, 0.28, 6.2);
  put(lit, new THREE.BoxGeometry(1.5, 0.08, 0.7), "#5c3b2a", -5.4, 0.74, -4.2);
  put(glow, new THREE.PlaneGeometry(0.5, 0.3), amber, -5.4, 1.05, -4.5);
}

export function districtSpin(group, time) {
  const spin = group.getObjectByName("district-spin");
  if (spin) spin.rotation.y = time * 0.6;
}
