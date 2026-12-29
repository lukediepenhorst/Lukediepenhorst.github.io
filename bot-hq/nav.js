/*
  Waypoint fields for every floor.

  Each open cell is a node. A cell is open only when the floor says the
  center and a small ring around it are clear, so a bot does not route
  through a chair or a wall. Routes are A* on that graph, then a short
  string-pull so the walk is not a staircase of 0.8 m hops.
*/

const STEP = 0.8;
const X0 = -9.2;
const X1 = 9.2;
const Z0 = -7.2;
const Z1 = 12.2;

function key(ix, iz) {
  return ix + "," + iz;
}

function clearAt(blocked, x, z) {
  if (blocked(x, z)) return false;
  const ring = 0.28;
  return !blocked(x + ring, z) && !blocked(x - ring, z) && !blocked(x, z + ring) && !blocked(x, z - ring);
}

export function buildField(blocked) {
  const nodes = [];
  const lookup = new Map();
  const xCount = Math.round((X1 - X0) / STEP);
  const zCount = Math.round((Z1 - Z0) / STEP);
  for (let ix = 0; ix <= xCount; ix += 1) {
    for (let iz = 0; iz <= zCount; iz += 1) {
      const x = Math.round((X0 + ix * STEP) * 100) / 100;
      const z = Math.round((Z0 + iz * STEP) * 100) / 100;
      if (!clearAt(blocked, x, z)) continue;
      lookup.set(key(ix, iz), nodes.length);
      nodes.push({ x: x, z: z, ix: ix, iz: iz, links: [] });
    }
  }
  const steps = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  nodes.forEach((node) => {
    steps.forEach((step) => {
      const other = lookup.get(key(node.ix + step[0], node.iz + step[1]));
      if (other === undefined) return;
      const nx = nodes[other];
      if (step[0] !== 0 && step[1] !== 0) {
        const a = lookup.get(key(node.ix + step[0], node.iz));
        const b = lookup.get(key(node.ix, node.iz + step[1]));
        if (a === undefined || b === undefined) return;
      }
      const cost = step[0] !== 0 && step[1] !== 0 ? 1.414 : 1;
      node.links.push({ i: other, cost: cost });
    });
  });

  function nearest(x, z) {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < nodes.length; i += 1) {
      const d = (nodes[i].x - x) * (nodes[i].x - x) + (nodes[i].z - z) * (nodes[i].z - z);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  function route(x0, z0, x1, z1) {
    if (!nodes.length) return [{ x: x1, z: z1 }];
    const start = nearest(x0, z0);
    const goal = nearest(x1, z1);
    if (start === goal) return [{ x: x1, z: z1 }];
    const open = [start];
    const came = new Map();
    const gScore = new Map();
    gScore.set(start, 0);
    const fScore = new Map();
    fScore.set(start, heuristic(nodes[start], nodes[goal]));
    const closed = new Set();
    let guard = 0;
    while (open.length && guard < nodes.length * 4) {
      guard += 1;
      let bi = 0;
      for (let i = 1; i < open.length; i += 1) {
        if ((fScore.get(open[i]) || Infinity) < (fScore.get(open[bi]) || Infinity)) bi = i;
      }
      const current = open.splice(bi, 1)[0];
      if (closed.has(current)) continue;
      closed.add(current);
      if (current === goal) return smooth(rebuild(came, current, x1, z1), blocked);
      const node = nodes[current];
      for (let i = 0; i < node.links.length; i += 1) {
        const link = node.links[i];
        if (closed.has(link.i)) continue;
        const next = (gScore.get(current) || 0) + link.cost;
        if (next < (gScore.get(link.i) || Infinity)) {
          came.set(link.i, current);
          gScore.set(link.i, next);
          fScore.set(link.i, next + heuristic(nodes[link.i], nodes[goal]));
          open.push(link.i);
        }
      }
    }
    return [{ x: x1, z: z1 }];
  }

  function rebuild(came, current, x1, z1) {
    const out = [{ x: x1, z: z1 }];
    const seen = new Set();
    let cursor = current;
    while (came.has(cursor) && !seen.has(cursor) && out.length < 80) {
      seen.add(cursor);
      const node = nodes[cursor];
      out.push({ x: node.x, z: node.z });
      cursor = came.get(cursor);
    }
    out.reverse();
    return out;
  }

  return { nodes: nodes, nearest: nearest, route: route };
}

function heuristic(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function smooth(points, blocked) {
  if (points.length < 3) return points;
  const out = [points[0]];
  let anchor = 0;
  for (let i = 2; i < points.length; i += 1) {
    if (!segmentClear(points[anchor], points[i], blocked)) {
      out.push(points[i - 1]);
      anchor = i - 1;
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

function segmentClear(a, b, blocked) {
  const dist = Math.hypot(b.x - a.x, b.z - a.z);
  const steps = Math.max(2, Math.ceil(dist / 0.35));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    if (blocked(x, z)) return false;
  }
  return true;
}

export const ROOMS = {
  0: {
    door: { x: 0.6, z: 9.4 },
    reception: { x: 0.8, z: 5.2 },
    lounge: { x: 4.2, z: 3.4 },
    art: { x: -6.2, z: 2.2 },
  },
  41: {
    door: { x: 1.2, z: 8.4 },
    desks: { x: -2.2, z: 1.2 },
    pipeline: { x: -1.2, z: -4.8 },
    lounge: { x: -6.4, z: 2.6 },
  },
  42: {
    door: { x: -1.2, z: 9.2 },
    meeting: { x: 4.2, z: -4.2 },
    desks: { x: -3.2, z: 1.4 },
    lounge: { x: 2.2, z: 4.6 },
  },
  43: {
    door: { x: -3.2, z: 7.6 },
    benches: { x: -4.2, z: 1.2 },
    holo: { x: 5.4, z: -3.6 },
    racks: { x: 6.4, z: 0.4 },
  },
  44: {
    door: { x: 0.2, z: 4.6 },
    lounge: { x: 0.4, z: 1.6 },
    kitchen: { x: -5.2, z: 1.4 },
    pool: { x: -4.2, z: 5.2 },
    study: { x: -4.4, z: -3.2 },
  },
  [-1]: {
    door: { x: 34.2, z: 26.6 },
    living: { x: 30.6, z: 31.6 },
    office: { x: 39.4, z: 27.8 },
    kitchen: { x: 40.2, z: 33.4 },
    pool: { x: 32.8, z: 41.2 },
  },
};

export function roomPoint(floorId, name) {
  const book = ROOMS[floorId] || ROOMS[42];
  const keyName = (name || "door").toLowerCase();
  return book[keyName] || book.door;
}

export function patrolLoop(blocked, home) {
  const marks = [
    [home.x, home.z],
    [-4.2, 8.2],
    [3.6, 8.2],
    [3.6, 2.4],
    [-4.2, 2.4],
  ];
  const open = [];
  marks.forEach((mark) => {
    if (!blocked(mark[0], mark[1])) open.push({ x: mark[0], z: mark[1] });
  });
  if (open.length < 2) open.push({ x: home.x, z: home.z }, { x: home.x, z: Math.min(10, home.z + 2) });
  return open;
}
