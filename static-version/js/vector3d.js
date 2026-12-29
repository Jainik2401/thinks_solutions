/* Tiny 3D vector engine: shapes, rotation and perspective projection. No libraries. */
(function () {
  'use strict';

  // Every shape is sampled on the same COLS x ROWS grid, so any shape can
  // morph smoothly into any other one, point for point.
  const COLS = 48;
  const ROWS = 26;
  const TAU = Math.PI * 2;

  function build(fn) {
    const out = new Float32Array(COLS * ROWS * 3);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const p = fn(c / COLS, r / (ROWS - 1)); // u wraps around, v runs end to end
        out.set(p, (r * COLS + c) * 3);
      }
    }
    return out;
  }

  function spherePoint(u, v) {
    const a = u * TAU, b = (v - 0.5) * Math.PI;
    return [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)];
  }

  // Tube around a curve, used by the knot and the helix.
  function tube(curve, t, angle, radius) {
    const p = curve(t), q = curve(t + 0.001);
    const tx = q[0] - p[0], ty = q[1] - p[1], tz = q[2] - p[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    const T = [tx / tl, ty / tl, tz / tl];
    let N = [-T[2], 0, T[0]];
    const nl = Math.hypot(N[0], N[1], N[2]) || 1;
    N = [N[0] / nl, N[1] / nl, N[2] / nl];
    const B = [
      T[1] * N[2] - T[2] * N[1],
      T[2] * N[0] - T[0] * N[2],
      T[0] * N[1] - T[1] * N[0]
    ];
    const cs = Math.cos(angle) * radius, sn = Math.sin(angle) * radius;
    return [0, 1, 2].map(i => p[i] + N[i] * cs + B[i] * sn);
  }

  const shapes = {
    sphere: build((u, v) => spherePoint(u, v).map(n => n * 1.05)),

    cube: build((u, v) => {
      const p = spherePoint(u, v);
      const m = Math.max(Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[2]));
      return p.map(n => (n / m) * 0.8);
    }),

    capsule: build((u, v) => {
      const p = spherePoint(u, v);
      return [p[0] * 0.6, p[1] * 0.6 + Math.sign(p[1]) * 0.55, p[2] * 0.6];
    }),

    torus: build((u, v) => {
      const a = u * TAU, b = v * TAU;
      const R = 0.82 + 0.34 * Math.cos(b);
      return [R * Math.cos(a), R * Math.sin(a), 0.34 * Math.sin(b)];
    }),

    knot: build((u, v) => {
      const curve = t => {
        const a = t * TAU;
        const r = 0.72 + 0.3 * Math.cos(3 * a);
        return [r * Math.cos(2 * a), r * Math.sin(2 * a), 0.38 * Math.sin(3 * a)];
      };
      return tube(curve, v, u * TAU, 0.17);
    }),

    helix: build((u, v) => {
      const curve = t => [0.62 * Math.cos(t * TAU * 3), t * 2.3 - 1.15, 0.62 * Math.sin(t * TAU * 3)];
      return tube(curve, v, u * TAU, 0.2);
    }),

    wave: build((u, v) => {
      const a = u * TAU, r = 0.08 + v * 1.3;
      const y = 0.3 * Math.sin(r * 7) * (1 - v * 0.5) + 0.08 * Math.sin(a * 5);
      return [r * Math.cos(a), y, r * Math.sin(a)];
    })
  };

  // Rotate around Y then X, then apply perspective.
  function project(x, y, z, rx, ry, scale, cx, cy) {
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const y1 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const f = 3.6 / (3.6 + z2);
    return [cx + x1 * f * scale, cy - y1 * f * scale, z2];
  }

  // Small polyhedra for the service card icons.
  const phi = (1 + Math.sqrt(5)) / 2;
  function solid(verts) {
    const norm = Math.max(...verts.map(v => Math.hypot(...v)));
    const pts = verts.map(v => v.map(n => n / norm));
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    let min = Infinity;
    pts.forEach((a, i) => pts.slice(i + 1).forEach(b => { min = Math.min(min, dist(a, b)); }));
    const edges = [];
    pts.forEach((a, i) => pts.forEach((b, j) => {
      if (j > i && dist(a, b) < min * 1.05) edges.push([i, j]);
    }));
    return { pts, edges };
  }
  const signs = [-1, 1];
  const cube = [];
  signs.forEach(x => signs.forEach(y => signs.forEach(z => cube.push([x, y, z]))));
  const icosa = [];
  signs.forEach(a => signs.forEach(b => {
    icosa.push([0, a, b * phi], [a, b * phi, 0], [b * phi, 0, a]);
  }));
  const ring = (n, y) => Array.from({ length: n }, (_, i) =>
    [Math.cos(i / n * TAU), y, Math.sin(i / n * TAU)]);

  const solids = {
    cube: solid(cube),
    octa: solid([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]),
    icosa: solid(icosa),
    tetra: solid([[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]]),
    prism: solid([...ring(3, 0.85), ...ring(3, -0.85)]),
    pyramid: solid([[1, -0.7, 0], [0, -0.7, 1], [-1, -0.7, 0], [0, -0.7, -1], [0, 0.72, 0]])
  };

  window.Vector3D = { COLS, ROWS, shapes, solids, project };
})();
