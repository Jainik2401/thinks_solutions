import * as THREE from 'three';
import { ORANGE } from './three-kit';

const v2 = (x, y) => new THREE.Vector2(x, y);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,170,60,0.9)');
  g.addColorStop(0.3, 'rgba(255,122,0,0.3)');
  g.addColorStop(1, 'rgba(255,122,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// The logo's lightbulb as a real object, in three parts that can separate.
export function makeBulb() {
  const group = new THREE.Group();
  const glass = new THREE.Group();
  const core = new THREE.Group();
  const base = new THREE.Group();

  const outline = new THREE.SplineCurve([
    v2(0.42, -0.62), v2(0.43, -0.4), v2(0.58, -0.12), v2(0.82, 0.2), v2(0.9, 0.55),
    v2(0.83, 0.92), v2(0.6, 1.22), v2(0.3, 1.38), v2(0.001, 1.42),
  ]).getPoints(64);
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, transmission: 1, thickness: 0.15, roughness: 0.02, ior: 1.45,
    clearcoat: 1, envMapIntensity: 1.4, side: THREE.DoubleSide,
  });
  glass.add(new THREE.Mesh(new THREE.LatheGeometry(outline, 96), glassMaterial));

  // Screw base: a metal profile with thread ridges.
  const thread = [v2(0.02, -1.36), v2(0.3, -1.33)];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    thread.push(v2(0.4 + 0.05 * Math.sin(t * Math.PI * 2 * 4.5) - (t < 0.15 ? (0.15 - t) * 0.5 : 0), -1.26 + t * 0.62));
  }
  thread.push(v2(0.45, -0.62), v2(0.42, -0.58));
  const metal = new THREE.MeshStandardMaterial({ color: 0xd9d9de, metalness: 1, roughness: 0.22 });
  base.add(new THREE.Mesh(new THREE.LatheGeometry(thread, 96), metal));
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.19, 48, 24),
    new THREE.MeshStandardMaterial({ color: 0x0a2d6b, metalness: 0.7, roughness: 0.3 }));
  tip.position.y = -1.37;
  tip.scale.y = 0.6;
  base.add(tip);

  // Collar where the glass meets the metal, and the dark insulator above the contact.
  const brass = new THREE.MeshStandardMaterial({ color: 0xd8a25a, metalness: 1, roughness: 0.25 });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.032, 24, 128), brass);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = -0.61;
  base.add(collar);
  const insulator = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.22, 0.09, 96),
    new THREE.MeshStandardMaterial({ color: 0x08080a, metalness: 0.2, roughness: 0.35 }));
  insulator.position.y = -1.33;
  base.add(insulator);

  // Filament: a glowing coil on two support wires.
  const coil = [];
  for (let i = 0; i <= 600; i++) {
    const t = i / 600, a = t * Math.PI * 2 * 24;
    coil.push(v3((t - 0.5) * 0.72 + Math.cos(a) * 0.02, 0.55 + Math.sin(t * Math.PI) * 0.12 + Math.sin(a) * 0.055, Math.cos(a) * 0.055));
  }
  const hot = new THREE.MeshStandardMaterial({ color: 0x1a0800, emissive: ORANGE, emissiveIntensity: 4 });
  core.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 1200, 0.01, 8), hot));
  [-1, 1].forEach((s) => {
    const wire = new THREE.CatmullRomCurve3([v3(s * 0.12, -0.55, 0), v3(s * 0.15, 0, 0), v3(s * 0.36, 0.55, 0)]);
    core.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 40, 0.014, 8), metal));
  });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.24, 0.4, 48), glassMaterial);
  stem.position.y = -0.4;
  core.add(stem);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
  }));
  halo.position.y = 0.55;
  halo.scale.setScalar(2.6);
  core.add(halo);
  const light = new THREE.PointLight(ORANGE, 6, 8);
  light.position.y = 0.55;
  core.add(light);

  // The five light rays from the logo.
  const rayMaterial = new THREE.MeshStandardMaterial({ color: ORANGE, emissive: ORANGE, emissiveIntensity: 0.8 });
  const rays = new THREE.Group();
  [-80, -40, 0, 40, 80].forEach((deg) => {
    const a = (deg * Math.PI) / 180;
    const ray = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.22, 8, 16), rayMaterial);
    ray.position.set(Math.sin(a) * 1.35, 0.55 + Math.cos(a) * 1.35, 0);
    ray.rotation.z = -a;
    rays.add(ray);
  });

  group.add(glass, core, base, rays);
  return { group, glass, core, base, rays, halo, light, hot };
}
