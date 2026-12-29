'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { mount } from '@/lib/three-kit';

const gates = [
  { name: 'Data', text: 'Prices arrive' },
  { name: 'Signal', text: 'Your rule decides' },
  { name: 'Risk check', text: 'Limits can say no' },
  { name: 'Order', text: 'Sent and recorded' },
];

// Marbles travel through the gates of a trading system. Some fail the risk check.
export default function Machine() {
  const stage = useRef(null);
  const labels = useRef([]);

  useEffect(() => mount(stage.current, (scene, camera) => {
    const metal = new THREE.MeshStandardMaterial({ color: 0xbfc8da, metalness: 1, roughness: 0.2 });
    const orange = new THREE.MeshStandardMaterial({ color: 0xff7a00, metalness: 0.6, roughness: 0.25 });
    const blue = new THREE.MeshStandardMaterial({ color: 0x2f6fe0, metalness: 0.7, roughness: 0.2 });
    const positions = [-4.5, -1.5, 1.5, 4.5];

    const cores = [
      new THREE.TorusKnotGeometry(0.3, 0.09, 128, 20),
      new THREE.OctahedronGeometry(0.52),
      new THREE.DodecahedronGeometry(0.48),
      new THREE.BoxGeometry(0.66, 0.66, 0.66),
    ];
    const parts = positions.map((_, i) => {
      const gate = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.07, 24, 96), i === 2 ? orange : metal);
      const core = new THREE.Mesh(cores[i], i === 2 ? orange : blue);
      core.position.y = 1.55;
      gate.add(ring, core);
      scene.add(gate);
      return { gate, ring, core };
    });

    const track = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 12, 12), metal);
    scene.add(track);

    const marble = new THREE.SphereGeometry(0.2, 32, 16);
    const good = new THREE.MeshStandardMaterial({ color: 0x35e0a1, emissive: 0x1a8f66, metalness: 0.3, roughness: 0.2 });
    const bad = new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0x8f1a2e, metalness: 0.3, roughness: 0.2 });
    const plain = new THREE.MeshStandardMaterial({ color: 0xe8edf7, metalness: 0.9, roughness: 0.15 });
    const marbles = Array.from({ length: 9 }, (_, i) => {
      const mesh = new THREE.Mesh(marble, plain);
      scene.add(mesh);
      return { mesh, offset: i / 9, rejected: i % 3 === 2 };
    });

    const spot = new THREE.Vector3();

    return (time) => {
      // Run left to right on wide screens, top to bottom on tall ones.
      const tall = camera.aspect < 0.9;
      const at = (along, across) => (tall ? [across, -along, 0] : [along, across, 0]);

      parts.forEach(({ gate, ring, core }, i) => {
        gate.position.set(...at(positions[i], 0));
        ring.rotation.set(tall ? Math.PI / 2 - 0.35 : 0, tall ? 0 : Math.PI / 2 - 0.45, 0);
        core.position.set(...(tall ? [1.75, 0, 0] : [0, 1.6, 0]));
        core.rotation.set(time * 0.6, time * 0.8 + i, 0);
      });
      track.rotation.z = tall ? 0 : Math.PI / 2;

      marbles.forEach(({ mesh, offset, rejected }) => {
        const t = (time * 0.11 + offset) % 1;
        const along = -6 + t * 12;
        const failed = rejected && along > 1.5;
        const fall = failed ? (along - 1.5) : 0;
        mesh.material = failed ? bad : along > 1.5 ? good : plain;
        mesh.position.set(...at(failed ? 1.5 + fall * 0.25 : along, -fall * fall * 0.45));
        mesh.scale.setScalar(Math.max(0.001, Math.min(1, t * 12, (1 - t) * 12, 1 - fall / 3.5)));
      });

      const distance = tall ? Math.max(27, 9 / camera.aspect) : Math.max(13, 23 / camera.aspect);
      camera.position.set(0, tall ? 0 : 1.2, distance);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();

      // Keep each HTML label next to its gate.
      positions.forEach((p, i) => {
        const label = labels.current[i];
        if (!label) return;
        spot.set(...at(p, tall ? -2.0 : -1.6)).project(camera);
        label.style.left = `${(spot.x + 1) * 50}%`;
        label.style.top = `${(1 - spot.y) * 50}%`;
      });
    };
  }), []);

  return (
    <div className="machine">
      <div ref={stage} className="canvas" aria-hidden="true" />
      <ol>
        {gates.map((g, i) => (
          <li key={g.name} ref={(el) => { labels.current[i] = el; }}>
            <b>{g.name}</b><span>{g.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
