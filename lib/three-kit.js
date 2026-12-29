import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const ORANGE = 0xff7a00;
export const NAVY = 0x0a2d6b;

// A renderer with soft studio lighting, so glass and metal have something to reflect.
export function createRenderer(options) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, ...options });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  return { renderer, environment };
}

// Runs a scene inside `el`, only while it is on screen. Returns a cleanup function.
export function mount(el, build, { bloom } = {}) {
  let kit;
  try {
    kit = createRenderer();
  } catch {
    return () => {}; // No WebGL: the text still shows.
  }
  const { renderer, environment } = kit;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.environment = environment;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const update = build(scene, camera);

  // Optional glow around bright parts. The multisampled target keeps edges smooth.
  let composer;
  if (bloom) {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, target);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), ...bloom));
    composer.addPass(new OutputPass());
  }

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = el;
    renderer.setSize(w, h);
    composer?.setPixelRatio(renderer.getPixelRatio());
    composer?.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(el);
  resize();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let time = 0, last = 0;
  const loop = (now) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (!reduced) time += dt;
    update(time, reduced ? 1 : 1 - Math.pow(0.005, dt || 0.016));
    if (composer) composer.render();
    else renderer.render(scene, camera);
  };
  const visible = new IntersectionObserver(([e]) => {
    last = 0;
    renderer.setAnimationLoop(e.isIntersecting ? loop : null);
  });
  visible.observe(el);

  return () => {
    renderer.setAnimationLoop(null);
    visible.disconnect();
    sizes.disconnect();
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    composer?.passes.forEach((p) => p.dispose?.());
    composer?.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}

// How far the page has scrolled through a tall section, from 0 to 1.
export function scrollProgress(section) {
  const box = section.getBoundingClientRect();
  const distance = box.height - window.innerHeight;
  return Math.min(1, Math.max(0, -box.top / (distance || 1)));
}
