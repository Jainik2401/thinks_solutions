'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { mount, scrollProgress } from '@/lib/three-kit';
import { screenTexture } from '@/lib/screens';

// A rounded slab, centred on its origin.
function slab(width, height, depth, radius, material) {
  const x = -width / 2, y = -height / 2, r = radius;
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(-x - r, y);
  shape.quadraticCurveTo(-x, y, -x, y + r);
  shape.lineTo(-x, -y - r);
  shape.quadraticCurveTo(-x, -y, -x - r, -y);
  shape.lineTo(x + r, -y);
  shape.quadraticCurveTo(x, -y, x, -y - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  const bevel = 0.015;
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3,
  });
  geometry.center();
  return new THREE.Mesh(geometry, material);
}

const screen = (w, h, texture) => new THREE.Mesh(
  new THREE.PlaneGeometry(w, h),
  new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }),
);

// A laptop that opens as you scroll, with a phone floating beside it.
export default function Devices() {
  const section = useRef(null);
  const stage = useRef(null);

  useEffect(() => mount(stage.current, (scene, camera) => {
    const aluminium = new THREE.MeshStandardMaterial({ color: 0x9a9ca3, metalness: 1, roughness: 0.32 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x0c0c0f, metalness: 0.4, roughness: 0.4 });
    const all = new THREE.Group();
    const laptop = new THREE.Group();

    const deck = slab(4, 2.7, 0.14, 0.18, aluminium);
    deck.rotation.x = -Math.PI / 2;
    laptop.add(deck);
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 13; col++) {
        const key = slab(0.23, 0.2, 0.04, 0.04, dark);
        key.rotation.x = -Math.PI / 2;
        key.position.set((col - 6) * 0.27, 0.075, -0.98 + row * 0.25);
        laptop.add(key);
      }
    }
    const pad = slab(1.4, 0.8, 0.035, 0.08, new THREE.MeshStandardMaterial({ color: 0x7d7f86, metalness: 1, roughness: 0.45 }));
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, 0.063, 0.8);
    laptop.add(pad);

    const lid = new THREE.Group(); // pivots at the hinge
    lid.position.set(0, 0.11, -1.33);
    const shell = slab(4, 2.6, 0.08, 0.18, aluminium);
    shell.position.y = 1.3;
    const bezel = slab(3.9, 2.5, 0.02, 0.13, dark);
    bezel.position.set(0, 1.3, 0.045);
    const display = screen(3.76, 2.35, screenTexture(1208, 755, false));
    display.position.set(0, 1.31, 0.058);
    lid.add(shell, bezel, display);
    laptop.add(lid);

    const phone = new THREE.Group();
    const body = slab(0.92, 1.9, 0.1, 0.16, aluminium);
    const face = screen(0.85, 1.83, screenTexture(440, 948, true));
    face.position.z = 0.056;
    phone.add(body, face);

    all.add(laptop, phone);
    scene.add(all);

    let shown = 0;
    return (time, ease) => {
      shown += (scrollProgress(section.current) - shown) * ease;
      const open = THREE.MathUtils.smoothstep(shown, 0, 0.55);
      const arrive = THREE.MathUtils.smoothstep(shown, 0.35, 0.75);
      const distance = Math.max(11.5, 10.5 / camera.aspect);
      camera.position.set(0, distance * 0.14, distance);
      camera.lookAt(0, 0.95, 0);
      lid.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, -0.2, open);
      laptop.position.set(-0.45 * arrive, -0.85, 0);
      all.rotation.y = (1 - open) * -0.7 + Math.sin(time * 0.4) * 0.07;
      phone.position.set(THREE.MathUtils.lerp(5.5, 1.75, arrive), 0.35 + Math.sin(time * 0.9) * 0.06, 1.2);
      phone.rotation.set(0, -0.28 - (1 - arrive) * 2.4, 0.05);
    };
  }), []);

  return (
    <section ref={section} className="devices">
      <div className="pin">
        <div ref={stage} className="canvas" aria-hidden="true" />
        <div className="chip-text">
          <p className="kicker">Web and mobile</p>
          <h2>One idea. <span className="gradient">Every screen.</span></h2>
          <p>Websites and apps designed together, so they feel like one product.</p>
        </div>
      </div>
    </section>
  );
}
