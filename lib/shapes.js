// Point clouds for the 3D scene. Every shape returns the same number of points,
// so any shape can morph into any other.
const TAU = Math.PI * 2;

// Repeatable pseudo-random numbers, so shapes look the same on every visit.
function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function cloud(count, fn) {
  const rnd = random(7);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) out.set(fn(i / count, rnd, i), i * 3);
  return out;
}

const onSphere = (rnd, r) => {
  const y = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - y * y);
  return [Math.cos(a) * s * r, y * r, Math.sin(a) * s * r];
};

// A tube of the given radius around a curve.
const around = (p, rnd, radius) => {
  const o = onSphere(rnd, radius);
  return [p[0] + o[0], p[1] + o[1], p[2] + o[2]];
};

export function makeShapes(count) {
  return {
    // Globe with a tilted orbit ring.
    sphere: cloud(count, (t, rnd) => {
      if (rnd() < 0.82) return onSphere(rnd, 1.25);
      const a = rnd() * TAU, r = 1.7 + rnd() * 0.12;
      return [Math.cos(a) * r, Math.cos(a) * r * 0.35 + (rnd() - 0.5) * 0.04, Math.sin(a) * r];
    }),
    // Cube with bright edges.
    cube: cloud(count, (t, rnd) => {
      const p = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1];
      const axis = Math.floor(rnd() * 3);
      p[axis] = rnd() < 0.5 ? -1 : 1;
      if (rnd() < 0.4) p[(axis + 1) % 3] = rnd() < 0.5 ? -1 : 1;
      return p.map((n) => n * 0.95);
    }),
    capsule: cloud(count, (t, rnd) => {
      const p = onSphere(rnd, 0.72);
      return [p[0], p[1] + Math.sign(p[1]) * 0.7, p[2]];
    }),
    // DNA style double helix with rungs.
    helix: cloud(count, (t, rnd, i) => {
      const y = rnd() * 3.2 - 1.6, a = y * 3.2;
      const x = Math.cos(a) * 0.8, z = Math.sin(a) * 0.8;
      if (i % 4 === 0) {
        const step = Math.round(y * 7) / 7, k = rnd() * 2 - 1;
        return [Math.cos(step * 3.2) * 0.8 * k, step, Math.sin(step * 3.2) * 0.8 * k];
      }
      const side = i % 2 ? 1 : -1;
      return around([x * side, y, z * side], rnd, 0.09);
    }),
    wave: cloud(count, (t, rnd) => {
      const x = rnd() * 3.8 - 1.9, z = rnd() * 3.8 - 1.9;
      return [x, Math.sin(x * 2.6) * Math.cos(z * 2.2) * 0.45, z];
    }),
    knot: cloud(count, (t, rnd) => {
      const a = rnd() * TAU, r = 1.05 + 0.45 * Math.cos(3 * a);
      return around([r * Math.cos(2 * a), r * Math.sin(2 * a), 0.55 * Math.sin(3 * a)], rnd, 0.2);
    }),
    torus: cloud(count, (t, rnd) => {
      const a = rnd() * TAU, b = rnd() * TAU, r = 1.2 + 0.42 * Math.cos(b);
      return [r * Math.cos(a), r * Math.sin(a), 0.42 * Math.sin(b)];
    }),
    // Starting cloud for the entrance animation.
    scatter: cloud(count, (t, rnd) => onSphere(rnd, 3 + rnd() * 5)),
  };
}
