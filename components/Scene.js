'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { makeShapes } from '@/lib/shapes';

const vertexShader = /* glsl */ `
  attribute vec3 aTarget;
  attribute float aSeed;
  uniform float uMix, uTime, uSize, uRatio;
  uniform vec2 uMouse;
  uniform float uAspect;
  varying float vSeed;
  varying float vDepth;

  void main() {
    // Each particle starts a little later than the last, giving a flowing morph.
    float m = smoothstep(0.0, 1.0, clamp(uMix * 1.6 - aSeed * 0.6, 0.0, 1.0));
    vec3 p = mix(position, aTarget, m);
    // Swirl outwards while travelling, then settle.
    p += sin(vec3(aSeed * 31.0, aSeed * 57.0, aSeed * 83.0)) * sin(m * 3.14159) * 0.55;
    p += 0.025 * sin(uTime * 1.4 + aSeed * 40.0 + p.yzx * 3.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Push particles away from the cursor.
    vec2 ndc = gl_Position.xy / gl_Position.w;
    vec2 away = (ndc - uMouse) * vec2(uAspect, 1.0);
    float push = smoothstep(0.28, 0.0, length(away));
    gl_Position.xy += normalize(away + 0.0001) / vec2(uAspect, 1.0) * push * 0.12 * gl_Position.w;

    gl_PointSize = uSize * uRatio * (0.5 + aSeed) * (6.0 / -mv.z);
    vSeed = aSeed;
    vDepth = smoothstep(-8.5, -4.0, mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity, uTime;
  varying float vSeed;
  varying float vDepth;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    vec3 cyan = vec3(0.13, 0.83, 0.93);
    vec3 violet = vec3(0.55, 0.36, 0.96);
    vec3 pink = vec3(0.96, 0.33, 0.66);
    float k = fract(vSeed + uTime * 0.04);
    vec3 color = k < 0.5 ? mix(cyan, violet, k * 2.0) : mix(violet, pink, k * 2.0 - 1.0);
    color = mix(color, cyan, step(0.5, k) * smoothstep(0.9, 1.0, k));
    float alpha = smoothstep(0.5, 0.05, d) * (0.25 + 0.75 * vDepth) * uOpacity;
    gl_FragColor = vec4(color, alpha);
  }
`;

export default function Scene() {
  const holder = useRef(null);

  useEffect(() => {
    const el = holder.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return; // No WebGL: the page still works with its gradient background.
    }
    el.appendChild(renderer.domElement);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 960;
    const count = small ? 7000 : 18000;
    const shapes = makeShapes(count);
    const ratio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(ratio);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 6;

    const geometry = new THREE.BufferGeometry();
    const from = new THREE.BufferAttribute(Float32Array.from(shapes.scatter), 3);
    const to = new THREE.BufferAttribute(Float32Array.from(shapes.sphere), 3);
    const seeds = Float32Array.from({ length: count }, (_, i) => (i * 0.618034) % 1);
    geometry.setAttribute('position', from);
    geometry.setAttribute('aTarget', to);
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const uniforms = {
      uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: small ? 2.2 : 2.6 },
      uRatio: { value: ratio }, uMouse: { value: new THREE.Vector2(9, 9) },
      uAspect: { value: 1 }, uOpacity: { value: 1 },
    };
    const material = new THREE.ShaderMaterial({
      uniforms, vertexShader, fragmentShader,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;

    // Vector wireframe cage and orbit rings around the particles.
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x7c6cff, transparent: true, opacity: 0.16 });
    const ico = new THREE.IcosahedronGeometry(2.05, 1);
    const cageGeometry = new THREE.WireframeGeometry(ico);
    const cage = new THREE.LineSegments(cageGeometry, lineMaterial);
    const ringGeometry = new THREE.BufferGeometry().setFromPoints(
      new THREE.EllipseCurve(0, 0, 2.35, 2.35).getPoints(128));
    const rings = [1.15, -0.55].map((tilt) => {
      const ring = new THREE.Line(ringGeometry, lineMaterial);
      ring.rotation.x = tilt;
      return ring;
    });
    const group = new THREE.Group();
    group.add(points, cage, ...rings);
    scene.add(group);

    // Background stars.
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(
      shapes.scatter.slice(0, (small ? 300 : 900) * 3).map((n) => n * 2.4), 3));
    const starMaterial = new THREE.PointsMaterial({ color: 0xaab4ff, size: 0.035, transparent: true, opacity: 0.5 });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    const sections = [...document.querySelectorAll('section[data-shape]')];
    let section = sections[0];
    let hover = null;
    let shape = 'sphere';
    const pointer = new THREE.Vector2(9, 9);

    // Freeze the particles where they are now, then head for the new shape.
    function morphTo(name) {
      if (name === shape) return;
      shape = name;
      const m = uniforms.uMix.value;
      for (let i = 0; i < count; i++) {
        const k = Math.min(1, Math.max(0, m * 1.6 - seeds[i] * 0.6));
        const s = k * k * (3 - 2 * k);
        for (let j = i * 3; j < i * 3 + 3; j++) from.array[j] += (to.array[j] - from.array[j]) * s;
      }
      to.array.set(shapes[name]);
      from.needsUpdate = to.needsUpdate = true;
      uniforms.uMix.value = 0;
    }

    function onScroll() {
      const mid = window.innerHeight / 2;
      section = sections.filter((s) => s.getBoundingClientRect().top <= mid).pop() || sections[0];
    }
    function onResize() {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      uniforms.uAspect.value = camera.aspect;
    }
    const onMove = (e) => {
      if (e.pointerType !== 'mouse' || reduced) return;
      pointer.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    };
    const onLeave = () => pointer.set(9, 9);
    const onMorph = (e) => { hover = e.detail; };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('morph', onMorph);
    document.addEventListener('pointerleave', onLeave);
    onResize();
    onScroll();

    let last = performance.now();
    let placed = false;
    renderer.setAnimationLoop((now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduced) uniforms.uTime.value += dt;
      const t = uniforms.uTime.value;

      morphTo(hover || section.dataset.shape);
      uniforms.uMix.value = reduced ? 1 : Math.min(1, uniforms.uMix.value + dt / 1.8);
      uniforms.uMouse.value.lerp(pointer, pointer.x > 2 ? 1 : 0.15);

      // Place the shape beside the text on wide screens, behind it on narrow ones.
      const wide = window.innerWidth >= 960;
      const halfWidth = Math.tan(THREE.MathUtils.degToRad(22.5)) * 6 * camera.aspect;
      const x = wide ? Number(section.dataset.x) * halfWidth * 0.46 : 0;
      const scale = wide ? Math.min(1, camera.aspect / 1.7) * (section.id === 'services' ? 0.72 : 1) : 0.62;
      const opacity = wide ? 0.95 : 0.32;
      const ease = reduced || !placed ? 1 : 1 - Math.pow(0.02, dt);
      placed = true;
      group.position.x += (x - group.position.x) * ease;
      group.scale.setScalar(group.scale.x + (scale - group.scale.x) * ease);
      uniforms.uOpacity.value += (opacity - uniforms.uOpacity.value) * ease;
      lineMaterial.opacity = wide ? 0.16 : 0.07;

      const tiltX = pointer.x > 2 ? 0 : -pointer.y * 0.2;
      const tiltY = pointer.x > 2 ? 0 : pointer.x * 0.3;
      points.rotation.y = t * 0.18 + tiltY;
      points.rotation.x = 0.28 + tiltX;
      cage.rotation.set(t * 0.05, -t * 0.08, 0);
      rings[0].rotation.y = t * 0.2;
      rings[1].rotation.y = -t * 0.14;
      stars.rotation.y = t * 0.012;
      stars.position.y = window.scrollY * 0.0004;
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('morph', onMorph);
      document.removeEventListener('pointerleave', onLeave);
      [geometry, material, ico, cageGeometry, ringGeometry, lineMaterial, starGeometry, starMaterial]
        .forEach((r) => r.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={holder} className="stage" aria-hidden="true" />;
}
