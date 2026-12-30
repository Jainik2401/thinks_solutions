'use client';
import { useEffect, useRef } from 'react';
import { COUNT, makeShapes } from '@/lib/shapes';

const NAVY = '#00204e';
const ORANGE = '#ff7a00';

// Draws the 3D vector scene on a 2D canvas behind the page.
export default function Engine() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shapes = makeShapes();
    const blocks = [...document.querySelectorAll('[data-shape]')];

    const pos = Float32Array.from(shapes.bulb.pts, (n) => n * 2.4); // starts exploded
    const screen = new Float32Array(COUNT * 3);
    let name = 'bulb', shape = shapes.bulb, old = null, mix = 1;
    let links = [];
    let signals = [];
    let W = 0, H = 0, raf = 0, last = performance.now(), clock = 0;
    let block = blocks[0];
    let view = null;
    const spin = { yaw: 0, pitch: 0 };
    const mouse = { x: -999, y: -999 };
    let drag = null;

    function connect() {
      links = Array.from({ length: COUNT }, () => []);
      shape.edges.forEach(([a, b]) => { links[a].push(b); links[b].push(a); });
    }

    // A signal is a bright dot travelling along one line, then hopping to the next.
    function fire(from, hops) {
      if (signals.length > 240 || !links[from].length) return;
      const to = links[from][Math.floor(Math.random() * links[from].length)];
      signals.push({ from, to, t: 0, hops });
    }

    function burst(x, y) {
      const near = [];
      for (let i = 0; i < COUNT; i++) {
        near.push([Math.hypot(screen[i * 3] - x, screen[i * 3 + 1] - y), i]);
      }
      near.sort((a, b) => a[0] - b[0]);
      near.slice(0, 60).forEach(([, i]) => fire(i, 9));
    }

    function setShape(next) {
      if (next === name) return;
      name = next;
      old = shape;
      shape = shapes[next];
      mix = 0;
      signals = [];
      connect();
    }

    let override = null; // set by the Idea Engine demo
    const onThink = () => {
      override = { shape: 'network', until: performance.now() + 6000 };
      setTimeout(() => { for (let i = 0; i < COUNT; i += 6) fire(i, 8); }, 500);
    };

    function onScroll() {
      const mid = window.innerHeight / 2;
      block = blocks.filter((b) => b.getBoundingClientRect().top <= mid).pop() || blocks[0];
      override = null;
    }
    function onResize() {
      W = window.innerWidth;
      H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const onMove = (e) => {
      if (drag) {
        spin.yaw += (e.clientX - drag.x) * 0.008;
        spin.pitch = Math.max(-1, Math.min(1, spin.pitch + (e.clientY - drag.y) * 0.006));
        drag = { x: e.clientX, y: e.clientY };
      }
      if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; }
    };
    const onDown = (e) => {
      if (e.target.closest('a, button, input, textarea, label, .panel, footer, h1, h2, h3, p')) return;
      burst(e.clientX, e.clientY);
      if (e.pointerType === 'mouse') {
        drag = { x: e.clientX, y: e.clientY };
        e.preventDefault();
      }
    };
    const onUp = () => { drag = null; };
    const onSpark = () => burst(view.x, view.y);

    function lines(set, alpha) {
      // Split by colour and depth so near lines look stronger than far ones.
      const paths = Array.from({ length: 6 }, () => new Path2D());
      set.edges.forEach(([a, b]) => {
        const i = a * 3, j = b * 3;
        const z = (screen[i + 2] + screen[j + 2]) / 2;
        const depth = z < -0.35 ? 0 : z < 0.35 ? 1 : 2;
        const path = paths[(set.hot[a] && set.hot[b] ? 3 : 0) + depth];
        path.moveTo(screen[i], screen[i + 1]);
        path.lineTo(screen[j], screen[j + 1]);
      });
      paths.forEach((path, n) => {
        ctx.strokeStyle = n < 3 ? NAVY : ORANGE;
        ctx.lineWidth = n < 3 ? 1 : 1.5;
        ctx.globalAlpha = [0.75, 0.4, 0.16][n % 3] * alpha;
        ctx.stroke(path);
      });
    }

    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduced) clock += dt;

      if (override && now > override.until) override = null;
      setShape(override ? override.shape : block.dataset.shape);
      mix = reduced ? 1 : Math.min(1, mix + dt * 1.1);
      const ease = reduced ? 1 : 1 - Math.pow(0.015, dt);
      for (let i = 0; i < COUNT * 3; i++) pos[i] += (shape.pts[i] - pos[i]) * ease;

      const wide = W >= 960;
      const want = wide
        ? { x: W * Number(block.dataset.x || 0.73), y: H * 0.58, size: Math.min(W * 0.165, H * 0.28), alpha: Number(block.dataset.alpha || 1) }
        : { x: W / 2, y: H * 0.55, size: Math.min(W, H) * 0.34, alpha: 0.16 };
      view = view || { ...want };
      for (const k in view) view[k] += (want[k] - view[k]) * ease;

      // Sway rather than spin, so the bulb stays recognisable.
      const yaw = spin.yaw + Math.sin(clock * 0.35) * 0.7;
      const pitch = spin.pitch + 0.16;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
      for (let i = 0; i < COUNT * 3; i += 3) {
        const x = pos[i] * cy - pos[i + 2] * sy;
        const z = pos[i] * sy + pos[i + 2] * cy;
        const y = pos[i + 1] * cx - z * sx;
        const depth = pos[i + 1] * sx + z * cx;
        const f = 4 / (4 + depth);
        let px = view.x + x * f * view.size;
        let py = view.y - y * f * view.size;
        const dx = px - mouse.x, dy = py - mouse.y, d = Math.hypot(dx, dy);
        if (d < 90 && d > 0 && !drag && !reduced) {
          px += (dx / d) * (90 - d) * 0.25;
          py += (dy / d) * (90 - d) * 0.25;
        }
        screen[i] = px;
        screen[i + 1] = py;
        screen[i + 2] = depth;
      }

      ctx.clearRect(0, 0, W, H);

      // Soft orange light behind the bulb.
      if (name === 'bulb') {
        const g = ctx.createRadialGradient(view.x, view.y - view.size * 0.4, 0, view.x, view.y - view.size * 0.4, view.size * 1.6);
        g.addColorStop(0, `rgba(255,150,30,${(0.2 + 0.05 * Math.sin(clock * 3)) * view.alpha})`);
        g.addColorStop(1, 'rgba(255,150,30,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }

      if (old && mix < 1) lines(old, (1 - mix) * view.alpha);
      lines(shape, mix * view.alpha);

      for (let i = 0; i < COUNT; i += 3) {
        const j = i * 3;
        ctx.fillStyle = shape.hot[i] ? ORANGE : NAVY;
        ctx.globalAlpha = (screen[j + 2] < 0 ? 0.8 : 0.3) * view.alpha;
        ctx.fillRect(screen[j] - 1.5, screen[j + 1] - 1.5, 3, 3);
      }

      if (!reduced && Math.random() < 0.25) fire(Math.floor(Math.random() * COUNT), 6);
      const next = [];
      ctx.fillStyle = ORANGE;
      ctx.strokeStyle = ORANGE;
      ctx.lineWidth = 2.5;
      signals.forEach((s) => {
        s.t += dt * 6;
        if (s.t >= 1) {
          if (s.hops > 0 && links[s.to].length) {
            const options = links[s.to].filter((n) => n !== s.from);
            const to = options.length ? options[Math.floor(Math.random() * options.length)] : s.from;
            next.push({ from: s.to, to, t: 0, hops: s.hops - 1 });
          }
          return;
        }
        next.push(s);
        const a = s.from * 3, b = s.to * 3;
        const x = screen[a] + (screen[b] - screen[a]) * s.t;
        const y = screen[a + 1] + (screen[b + 1] - screen[a + 1]) * s.t;
        ctx.globalAlpha = view.alpha;
        ctx.beginPath();
        ctx.moveTo(screen[a], screen[a + 1]);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
      signals = next;
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    const listeners = [
      ['scroll', onScroll], ['resize', onResize], ['pointermove', onMove], ['pointerdown', onDown],
      ['pointerup', onUp], ['pointercancel', onUp], ['blur', onUp], ['think', onThink], ['spark', onSpark],
    ];
    listeners.forEach(([n, fn]) => window.addEventListener(n, fn));
    connect();
    onResize();
    onScroll();
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      listeners.forEach(([n, fn]) => window.removeEventListener(n, fn));
    };
  }, []);

  return <canvas ref={ref} className="stage" aria-hidden="true" />;
}
