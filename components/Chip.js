'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mount, scrollProgress, ORANGE, NAVY } from '@/lib/three-kit';

// An "AI chip" carrying the logo's bulb, with data pulsing along its circuits.
export default function Chip() {
  const section = useRef(null);
  const stage = useRef(null);

  useEffect(() => mount(stage.current, (scene, camera) => {
    const chip = new THREE.Group();
    const box = (w, h, d, material, x = 0, y = 0, z = 0, radius = 0.03) => {
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, radius), material);
      mesh.position.set(x, y, z);
      chip.add(mesh);
      return mesh;
    };
    const board = new THREE.MeshStandardMaterial({ color: 0x111218, metalness: 0.8, roughness: 0.35 });
    const body = new THREE.MeshStandardMaterial({ color: NAVY, metalness: 0.9, roughness: 0.25 });
    const steel = new THREE.MeshStandardMaterial({ color: 0xcfd2da, metalness: 1, roughness: 0.25 });
    const trace = new THREE.MeshStandardMaterial({ color: 0x3a2008, metalness: 1, roughness: 0.3 });
    const spark = new THREE.MeshBasicMaterial({ color: ORANGE });

    box(3, 0.16, 3, board, 0, 0, 0, 0.07);
    box(1.9, 0.3, 1.9, body, 0, 0.22, 0, 0.12);

    const texture = new THREE.TextureLoader().load('/bulb.png');
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }));
    mark.rotation.x = -Math.PI / 2;
    mark.position.y = 0.376;
    chip.add(mark);

    const pulses = [];
    for (let side = 0; side < 4; side++) {
      const turn = new THREE.Matrix4().makeRotationY((side * Math.PI) / 2);
      for (let k = -4; k <= 4; k++) {
        const place = (mesh) => { mesh.position.applyMatrix4(turn); mesh.rotation.y = (side * Math.PI) / 2; };
        place(box(0.3, 0.07, 0.09, steel, 1.08, 0.13, k * 0.19));
        const length = 1.1 + Math.abs(Math.sin(k * 2.3 + side)) * 1.3;
        place(box(length, 0.02, 0.035, trace, 1.5 + length / 2, 0, k * 0.27, 0.008));
        if ((k + side * 2) % 2 === 0) {
          const pulse = box(0.2, 0.035, 0.045, spark, 0, 0.01, 0, 0.012);
          pulse.rotation.y = (side * Math.PI) / 2;
          pulses.push({ pulse, turn, length, z: k * 0.27, offset: (k * 0.37 + side * 0.21 + 2) % 1 });
        }
      }
    }
    scene.add(chip);

    return (time, ease) => {
      const p = scrollProgress(section.current);
      camera.position.z = Math.max(9.5, 9 / camera.aspect);
      chip.rotation.x += (THREE.MathUtils.lerp(1.3, 0.55, p) - chip.rotation.x) * ease;
      chip.rotation.y = -0.7 + p * 1.4;
      chip.position.y = -0.95;
      pulses.forEach(({ pulse, turn, length, z, offset }) => {
        const t = (time * 0.6 + offset) % 1;
        pulse.position.set(1.5 + length * (1 - t), 0.02, z).applyMatrix4(turn);
      });
    };
  }, { bloom: [0.7, 0.4, 0.6] }), []);

  return (
    <section ref={section} className="chip" id="ai">
      <div className="pin">
        <div ref={stage} className="canvas" aria-hidden="true" />
        <div className="chip-text">
          <p className="kicker">Thinks AI</p>
          <h2>The thinking part.</h2>
          <p>Assistants, agents and predictions, wired into the tools you already use.</p>
        </div>
      </div>
    </section>
  );
}
