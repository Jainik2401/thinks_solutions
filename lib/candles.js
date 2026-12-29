import * as THREE from 'three';

export const UP = 0x3d8bff; // rising candle
export const DOWN = 0xff7a00; // falling candle

// A row of 3D candlesticks drawn with two instanced meshes, so it stays fast.
export function candleRow(count, { width = 0.2, dim = 1 } = {}) {
  const material = () => new THREE.MeshStandardMaterial({
    metalness: 0.55, roughness: 0.25, emissive: 0x111a33, transparent: dim < 1, opacity: dim,
  });
  const bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(width, 1, width), material(), count);
  const wicks = new THREE.InstancedMesh(new THREE.BoxGeometry(width * 0.14, 1, width * 0.14), material(), count);
  bodies.frustumCulled = wicks.frustumCulled = false;
  const group = new THREE.Group();
  group.add(bodies, wicks);
  const dummy = new THREE.Object3D();
  const colour = new THREE.Color();

  // `x(i)` places each candle and `y(price)` turns a price into a height.
  function set(candles, x, y) {
    candles.forEach((c, i) => {
      colour.set(c.close >= c.open ? UP : DOWN);
      const place = (mesh, top, bottom) => {
        dummy.position.set(x(i), (y(top) + y(bottom)) / 2, 0);
        dummy.scale.set(1, Math.max(0.04, y(top) - y(bottom)), 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, colour);
      };
      place(bodies, Math.max(c.open, c.close), Math.min(c.open, c.close));
      place(wicks, c.high, c.low);
    });
    [bodies, wicks].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }

  return { group, set };
}

// A smooth glowing line through a list of points.
export function ribbon(points, colour, radius = 0.025) {
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(
    new THREE.TubeGeometry(curve, points.length * 3, radius, 8),
    new THREE.MeshBasicMaterial({ color: colour, toneMapped: false }),
  );
}
