import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ORANGE, NAVY } from './three-kit';

// Small glossy objects and dust floating around the bulb.
export function makeOrbit() {
  const group = new THREE.Group();
  const glossy = (color, metalness = 0.8, roughness = 0.15) =>
    new THREE.MeshPhysicalMaterial({ color, metalness, roughness, clearcoat: 1 });
  const orange = glossy(ORANGE, 0.5, 0.25);
  const navy = glossy(NAVY);
  const chrome = glossy(0xe8eaf0, 1, 0.08);
  const glass = new THREE.MeshPhysicalMaterial({ transmission: 1, thickness: 0.6, roughness: 0.03, iridescence: 1 });

  // [geometry, material, x, y, z] on a wide screen
  const items = [
    [new THREE.TorusGeometry(0.34, 0.13, 32, 96), orange, -3.7, 0.2, 0],
    [new THREE.SphereGeometry(0.3, 48, 32), chrome, -2.4, -1.7, 1],
    [new RoundedBoxGeometry(0.55, 0.55, 0.55, 5, 0.12), navy, 3.5, -1.0, 0.5],
    [new THREE.SphereGeometry(0.42, 64, 48), glass, 3.0, 0.5, -0.5],
    [new THREE.IcosahedronGeometry(0.3, 0), chrome, -4.9, 1.0, -2],
    [new THREE.CapsuleGeometry(0.15, 0.4, 12, 32), orange, 2.3, -2.2, -1],
    [new THREE.TorusKnotGeometry(0.22, 0.08, 128, 24), navy, -4.4, -1.4, -1.5],
  ].map(([geometry, material, x, y, z]) => {
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    return { mesh, home: new THREE.Vector3(x, y, z) };
  });

  const positions = new Float32Array(500 * 3);
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = (Math.random() - 0.5) * 16;
    positions[i + 1] = (Math.random() - 0.5) * 9;
    positions[i + 2] = (Math.random() - 0.5) * 6 - 2;
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
    color: 0xffb466, size: 0.025, transparent: true, opacity: 0.55, depthWrite: false,
  }));
  group.add(dust);

  // `show` is 1 when the bulb is whole, 0 when it is apart.
  function update(time, show, wide, centre) {
    items.forEach(({ mesh, home }, i) => {
      const spread = 1 + (1 - show) * 0.8;
      mesh.position.set(
        centre.x * 0.5 + home.x * (wide ? 1 : 0.42) * spread,
        home.y * spread + Math.sin(time * 0.7 + i * 1.7) * 0.18,
        home.z,
      );
      mesh.rotation.set(time * 0.3 + i, time * 0.4 + i * 2, 0);
      mesh.scale.setScalar(Math.max(0.001, show) * (wide ? 1 : 0.6));
    });
    dust.rotation.y = Math.sin(time * 0.08) * 0.25;
    dust.position.y = Math.sin(time * 0.2) * 0.15;
  }

  return { group, update };
}
