'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mount } from '@/lib/three-kit';
import { UP, DOWN } from '@/lib/candles';

const LEVELS = 12;
const ROWS = 5;

// The order book as two walls of glass blocks, with trades meeting in the middle.
export default function OrderBook() {
  const stage = useRef(null);

  useEffect(() => mount(stage.current, (scene, camera) => {
    const world = new THREE.Group();
    scene.add(world);
    const block = new RoundedBoxGeometry(0.34, 1, 0.34, 3, 0.06);
    const glass = (color) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.4, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.88 });
    const materials = [glass(UP), glass(DOWN)]; // buyers, sellers
    const bars = [];
    materials.forEach((material, side) => {
      for (let level = 0; level < LEVELS; level++) {
        for (let r = 0; r < ROWS; r++) {
          const mesh = new THREE.Mesh(block, material);
          const x = (side ? 1 : -1) * (0.55 + level * 0.44);
          mesh.position.set(x, 0, (r - 2) * 0.55);
          world.add(mesh);
          bars.push({ mesh, level, r, side });
        }
      }
    });

    const price = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.6, 3), new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0.12, depthWrite: false }));
    price.position.y = -0.3;
    world.add(price);

    const dot = new THREE.SphereGeometry(0.09, 20, 12);
    const spark = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const trades = Array.from({ length: 14 }, (_, i) => {
      const mesh = new THREE.Mesh(dot, spark);
      world.add(mesh);
      return { mesh, offset: i / 14, side: i % 2 ? 1 : -1, z: ((i * 3) % 5 - 2) * 0.55 };
    });

    return (time) => {
      bars.forEach(({ mesh, level, r, side }) => {
        // Depth grows away from the current price, as resting orders pile up.
        const h = 0.25 + level * 0.2 + Math.sin(time * 1.6 + level * 0.9 + r * 1.7 + side * 3) * 0.2 + 0.2;
        mesh.scale.y = h;
        mesh.position.y = h / 2 - 1.6;
      });
      trades.forEach(({ mesh, offset, side, z }) => {
        const t = (time * 0.45 + offset) % 1;
        mesh.position.set(side * (1 - t) * 4.5, -1.4 + Math.sin(t * Math.PI) * 2.6, z);
        mesh.scale.setScalar(t > 0.9 ? (1 - t) * 10 : 1);
      });
      world.rotation.y = Math.sin(time * 0.25) * 0.35;
      const distance = Math.max(12.5, 23 / camera.aspect);
      camera.position.set(0, distance * 0.3, distance);
      camera.lookAt(0, 0, 0);
    };
  }), []);

  return <div ref={stage} className="canvas" aria-hidden="true" />;
}
