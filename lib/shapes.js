// Vector drawings for the 3D scene. Each shape is a set of strokes: points joined by lines.
// All shapes have the same number of points, so they can morph into each other.
export const COUNT = 620;
const TAU = Math.PI * 2;

function drawing() {
  const pts = [];
  const hot = []; // true = drawn in orange
  const edges = [];
  return {
    // Add a line through `list`; returns the index of its first point.
    stroke(list, { orange = false, closed = false, join = true } = {}) {
      const start = pts.length;
      list.forEach((p, i) => {
        pts.push(p);
        hot.push(orange);
        if (join && i) edges.push([start + i - 1, start + i]);
      });
      if (join && closed) edges.push([start + list.length - 1, start]);
      return start;
    },
    edge(a, b) { edges.push([a, b]); },
    done() {
      const out = new Float32Array(COUNT * 3);
      const flags = new Uint8Array(COUNT);
      // Spare points hide on top of existing ones.
      for (let i = 0; i < COUNT; i++) {
        const k = i < pts.length ? i : (i * 7) % pts.length;
        out.set(pts[k], i * 3);
        flags[i] = hot[k] ? 1 : 0;
      }
      return { pts: out, hot: flags, edges: edges.filter(([a, b]) => a < COUNT && b < COUNT) };
    },
  };
}

const circle = (n, r, y, cx = 0, cz = 0) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * TAU;
  return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
});

// The lightbulb from the logo.
function bulb() {
  const d = drawing();
  // Side profile as [height, radius]: glass dome, then the neck.
  const profile = [[1.2, 0.02], [1.14, 0.3], [0.98, 0.56], [0.74, 0.73], [0.45, 0.8], [0.15, 0.73], [-0.1, 0.57], [-0.32, 0.43], [-0.52, 0.38], [-0.66, 0.37]];
  for (let m = 0; m < 14; m++) {
    const a = (m / 14) * TAU;
    d.stroke(profile.map(([y, r]) => [Math.cos(a) * r, y, Math.sin(a) * r]), { orange: true });
  }
  [1, 3, 4, 6, 8].forEach((i) => d.stroke(circle(28, profile[i][1], profile[i][0]), { orange: true, closed: true }));
  [[-0.74, 0.4], [-0.87, 0.36], [-1.0, 0.3], [-1.12, 0.14]].forEach(([y, r]) =>
    d.stroke(circle(24, r, y), { orange: true, closed: true }));
  // Join the neck to the screw base
  for (let m = 0; m < 8; m++) {
    const a = (m / 8) * TAU;
    d.stroke([[-0.66, 0.37], [-0.74, 0.4], [-0.87, 0.36], [-1.0, 0.3], [-1.12, 0.14]]
      .map(([y, r]) => [Math.cos(a) * r, y, Math.sin(a) * r]), { orange: true });
  }
  // Filament
  d.stroke([[-0.14, -0.62, 0], [-0.2, 0.1, 0], [-0.3, 0.38, 0], [-0.15, 0.5, 0], [-0.05, 0.3, 0], [0.05, 0.3, 0], [0.15, 0.5, 0], [0.3, 0.38, 0], [0.2, 0.1, 0], [0.14, -0.62, 0]]);
  // Light rays
  [-90, -45, 0, 45, 90].forEach((deg) => {
    const a = (deg * Math.PI) / 180;
    d.stroke([0.98, 1.06, 1.15, 1.24].map((r) => [Math.sin(a) * r, 0.42 + Math.cos(a) * r, 0]), { orange: true });
  });
  return d.done();
}

// A globe collecting signals from outside.
function sense() {
  const d = drawing();
  for (let i = 1; i < 10; i++) {
    const b = (i / 10) * Math.PI - Math.PI / 2;
    d.stroke(circle(32, Math.cos(b) * 0.82, Math.sin(b) * 0.82), { closed: true });
  }
  for (let i = 0; i < 40; i++) {
    const y = 1 - (2 * (i + 0.5)) / 40, r = Math.sqrt(1 - y * y), a = i * 2.4;
    const dir = [Math.cos(a) * r, y, Math.sin(a) * r];
    d.stroke([1.55, 1.34, 1.14, 0.84].map((k) => dir.map((n) => n * k)), { orange: i % 3 === 0 });
  }
  return d.done();
}

// Two folded halves, like a brain.
function brain() {
  const d = drawing();
  [-1, 1].forEach((side) => {
    for (let s = 0; s < 11; s++) {
      const z = -0.92 + (s / 10) * 1.84;
      const size = Math.sqrt(1 - z * z * 0.92);
      d.stroke(Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * TAU;
        const fold = 1 + 0.11 * Math.sin(a * 7 + s * 1.9);
        const x = Math.max(0, Math.cos(a) * 0.62 * size * fold + 0.6 * size);
        const y = Math.sin(a) * 0.9 * size * fold * (Math.sin(a) < 0 ? 0.75 : 1);
        return [side * (x + 0.06), y + 0.1, z * 1.15];
      }), { closed: true, orange: s % 5 === 2 });
    }
  });
  return d.done();
}

// A core with agents working around it.
function agents() {
  const d = drawing();
  for (let i = 1; i < 6; i++) {
    const b = (i / 6) * Math.PI - Math.PI / 2;
    d.stroke(circle(20, Math.cos(b) * 0.5, Math.sin(b) * 0.5), { closed: true, orange: true });
  }
  const orbit = d.stroke(circle(90, 1.35, 0), { closed: true });
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU, x = Math.cos(a) * 1.35, z = Math.sin(a) * 1.35;
    const rings = [-0.14, 0, 0.14].map((y) =>
      d.stroke(circle(16, y ? 0.16 : 0.24, y, x, z), { closed: true }));
    const link = d.stroke([0.5, 0.75, 1.0, 1.1].map((r) => [Math.cos(a) * r, 0, Math.sin(a) * r]), { orange: true });
    d.edge(link + 3, orbit + k * 15);
    for (let i = 0; i < 16; i += 4) {
      d.edge(rings[0] + i, rings[1] + i);
      d.edge(rings[1] + i, rings[2] + i);
    }
  }
  const out = d.done();
  out.pts.forEach((n, i) => { out.pts[i] = n * 0.82; });
  return out;
}

// A neural network: layers of nodes, each wired to the next.
function network() {
  const d = drawing();
  const sizes = [4, 7, 9, 7, 3];
  let previous = [];
  sizes.forEach((n, l) => {
    const layer = [];
    for (let i = 0; i < n; i++) {
      const x = -1.3 + l * 0.65;
      const y = (i - (n - 1) / 2) * 0.28;
      const z = Math.sin(i * 2.1 + l) * 0.35;
      const at = d.stroke(circle(10, 0.065, y, x, z), { closed: true, orange: l === 0 || l === sizes.length - 1 });
      layer.push(at);
    }
    previous.forEach((a, i) => layer.forEach((b, j) => { if ((i + j * 2) % 3 === 0) d.edge(a, b + 5); }));
    previous = layer;
  });
  return d.done();
}

export function makeShapes() {
  return { bulb: bulb(), sense: sense(), brain: brain(), agents: agents(), network: network() };
}
