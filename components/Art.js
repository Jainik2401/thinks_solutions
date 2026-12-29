'use client';
import { useEffect } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createRenderer, ORANGE, NAVY } from '@/lib/three-kit';

// Renders each tile's 3D object once to an image, using a single WebGL context.
export default function Art() {
  useEffect(() => {
    let kit;
    try {
      kit = createRenderer({ alpha: true, preserveDrawingBuffer: true });
    } catch {
      return;
    }
    const { renderer, environment } = kit;
    renderer.setSize(720, 720);

    const material = (color, roughness = 0.18, metalness = 0.85) =>
      new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat: 1 });
    const orange = material(ORANGE, 0.25, 0.6);
    const navy = material(NAVY);
    const chrome = material(0xe8eaf0, 0.08, 1);
    const pearl = material(0xffffff, 0.3, 0.2);
    pearl.iridescence = 1;

    const mesh = (geometry, m, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(geometry, m);
      o.position.set(x, y, z);
      return o;
    };
    const ring = (r, m, rx, ry) => {
      const o = mesh(new THREE.TorusGeometry(r, 0.13, 48, 160), m);
      o.rotation.set(rx, ry, 0);
      return o;
    };

    const builders = {
      knot: () => [mesh(new THREE.TorusKnotGeometry(0.85, 0.3, 256, 48), orange)],
      sphere: () => [mesh(new THREE.SphereGeometry(0.95, 96, 64), navy), ring(1.35, orange, 1.25, 0.35), mesh(new THREE.SphereGeometry(0.2, 48, 32), chrome, 1, 0.9, 0.6)],
      capsule: () => [mesh(new THREE.CapsuleGeometry(0.62, 1.2, 24, 64), pearl), ring(0.75, orange, 1.57, 0)],
      rings: () => [ring(1.3, chrome, 0.5, 0.4), ring(0.95, orange, 1.4, -0.5), ring(0.6, navy, -0.4, 0.9)],
      gem: () => [mesh(new THREE.IcosahedronGeometry(1.25, 0), new THREE.MeshPhysicalMaterial({ color: 0x9db8ff, metalness: 0.9, roughness: 0.05, flatShading: true, iridescence: 1 }))],
      cube: () => [mesh(new RoundedBoxGeometry(1.6, 1.6, 1.6, 8, 0.32), orange), mesh(new THREE.SphereGeometry(0.42, 48, 32), chrome, 0.9, 0.9, 0.8)],
      stack: () => [-0.75, 0, 0.75].map((y, i) => mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.5, 96), [navy, chrome, orange][i], 0, y, 0)),
    };

    const scene = new THREE.Scene();
    scene.environment = environment;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    document.querySelectorAll('img[data-art]').forEach((img) => {
      const group = new THREE.Group();
      group.add(...builders[img.dataset.art]());
      group.rotation.set(0.45, 0.6, 0.15);
      scene.add(group);
      renderer.render(scene, camera);
      img.src = renderer.domElement.toDataURL();
      scene.remove(group);
      group.traverse((o) => o.geometry?.dispose());
    });

    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }, []);

  return null;
}
