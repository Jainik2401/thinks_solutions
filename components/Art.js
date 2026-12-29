'use client';
import { useEffect } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createRenderer, ORANGE, NAVY } from '@/lib/three-kit';

// Animates the 3D object on every service tile using a single WebGL context:
// each object is rendered offscreen, then copied to its tile's canvas.
export default function Art() {
  useEffect(() => {
    let kit;
    try {
      kit = createRenderer({ alpha: true });
    } catch {
      return;
    }
    const { renderer, environment } = kit;
    renderer.setSize(560, 560, false);

    const material = (color, roughness = 0.18, metalness = 0.85) =>
      new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat: 1 });
    const orange = material(ORANGE, 0.25, 0.6);
    const navy = material(NAVY);
    const chrome = material(0xe8eaf0, 0.08, 1);
    const pearl = material(0xffffff, 0.3, 0.2);
    pearl.iridescence = 1;
    const crystal = material(0x9db8ff, 0.05, 0.9);
    crystal.flatShading = true;
    crystal.iridescence = 1;

    const mesh = (geometry, m, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(geometry, m);
      o.position.set(x, y, z);
      return o;
    };
    const ring = (r, m, rx, ry) => {
      const o = mesh(new THREE.TorusGeometry(r, 0.13, 48, 128), m);
      o.rotation.set(rx, ry, 0);
      return o;
    };

    // Each builder returns its parts and, optionally, how they move.
    const builders = {
      knot: () => ({ parts: [mesh(new THREE.TorusKnotGeometry(0.85, 0.3, 220, 40), orange)] }),
      sphere: () => {
        const moon = mesh(new THREE.SphereGeometry(0.2, 40, 24), chrome);
        return {
          parts: [mesh(new THREE.SphereGeometry(0.95, 72, 48), navy), ring(1.35, orange, 1.25, 0.35), moon],
          move: (t) => moon.position.set(Math.cos(t) * 1.45, Math.sin(t) * 0.7, Math.sin(t) * 1.1),
        };
      },
      capsule: () => ({ parts: [mesh(new THREE.CapsuleGeometry(0.62, 1.2, 20, 48), pearl), ring(0.75, orange, 1.57, 0)] }),
      rings: () => {
        const parts = [ring(1.3, chrome, 0.5, 0.4), ring(0.95, orange, 1.4, -0.5), ring(0.6, navy, -0.4, 0.9)];
        return { parts, move: (t) => parts.forEach((p, i) => { p.rotation.x = t * (0.5 + i * 0.3) + i; }) };
      },
      gem: () => ({ parts: [mesh(new THREE.IcosahedronGeometry(1.25, 0), crystal)] }),
      cube: () => {
        const ball = mesh(new THREE.SphereGeometry(0.42, 40, 24), chrome);
        return {
          parts: [mesh(new RoundedBoxGeometry(1.6, 1.6, 1.6, 8, 0.32), orange), ball],
          move: (t) => ball.position.set(0.9, 0.9 + Math.sin(t * 2) * 0.2, 0.8),
        };
      },
      stack: () => {
        const parts = [navy, chrome, orange].map((m) => mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.5, 72), m));
        return { parts, move: (t) => parts.forEach((p, i) => { p.position.y = (i - 1) * (0.75 + Math.sin(t * 1.5) * 0.12); }) };
      },
    };

    const scene = new THREE.Scene();
    scene.environment = environment;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    const tiles = [...document.querySelectorAll('canvas[data-art]')].map((canvas, i) => {
      const { parts, move } = builders[canvas.dataset.art]();
      const group = new THREE.Group();
      group.add(...parts);
      return { canvas, ctx: canvas.getContext('2d'), group, move, i, visible: false, drawn: false };
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => { tiles.find((t) => t.canvas === e.target).visible = e.isIntersecting; });
    });
    tiles.forEach((t) => observer.observe(t.canvas));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = 0;
    renderer.setAnimationLoop((now) => {
      if (now - last < 32) return; // 30 frames a second is plenty here
      last = now;
      const time = reduced ? 0 : now / 1000;
      tiles.forEach((tile) => {
        if (!tile.visible || (reduced && tile.drawn)) return;
        const t = time + tile.i;
        tile.group.rotation.set(0.45 + Math.sin(t * 0.6) * 0.25, 0.6 + t * 0.45, 0.15);
        tile.move?.(t);
        scene.add(tile.group);
        renderer.render(scene, camera);
        tile.ctx.clearRect(0, 0, 560, 560);
        tile.ctx.drawImage(renderer.domElement, 0, 0, 560, 560);
        scene.remove(tile.group);
        tile.drawn = true;
      });
    });

    return () => {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      tiles.forEach((t) => t.group.traverse((o) => o.geometry?.dispose()));
      environment.dispose();
      renderer.dispose();
    };
  }, []);

  return null;
}
