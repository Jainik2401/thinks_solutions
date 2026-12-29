(function () {
  'use strict';

  const { COLS, ROWS, shapes, solids, project } = window.Vector3D;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stage = document.getElementById('stage');
  const ctx = stage.getContext('2d');
  const sections = [...document.querySelectorAll('section[data-shape]')];

  let W = 0, H = 0;
  let colors = {};
  let section = sections[0];
  let hoverShape = null;

  function readColors() {
    const s = getComputedStyle(root);
    colors = { line: s.getPropertyValue('--line').trim(), accent: s.getPropertyValue('--accent').trim() };
  }

  function fit(canvas, w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---------- Main morphing wireframe ---------- */
  const current = Float32Array.from(shapes.sphere);
  const screen = new Float32Array(COLS * ROWS * 3);
  const view = { x: 0, y: 0, scale: 0, alpha: 1 };
  const spin = { x: 0.35, y: 0, vx: 0, vy: 0 };
  const pointer = { x: 0, y: 0 };
  let drag = null;

  // Where the shape should sit for the section on screen.
  function target() {
    if (W <= 960) return { x: W / 2, y: H * 0.55, scale: Math.min(W, H) * 0.36, alpha: 0.22 };
    const left = section.dataset.side === 'left';
    const wide = section.id === 'services';
    return {
      x: W * (left ? 0.26 : wide ? 0.81 : 0.73),
      y: H * 0.53,
      scale: Math.min(W * (wide ? 0.13 : 0.2), H * 0.34),
      alpha: 1
    };
  }

  function drawShape(time) {
    const t = time / 1000;
    const goal = shapes[hoverShape || section.dataset.shape];
    const ease = reduced ? 1 : 0.06;
    for (let i = 0; i < current.length; i++) current[i] += (goal[i] - current[i]) * ease;

    const want = target();
    for (const k in view) view[k] += (want[k] - view[k]) * (reduced || !view.scale ? 1 : 0.06);

    if (!drag) {
      spin.y += spin.vy + (reduced ? 0 : 0.0028);
      spin.x += spin.vx;
      spin.vx *= 0.93;
      spin.vy *= 0.93;
    }
    const rx = spin.x + pointer.y * 0.25;
    const ry = spin.y + pointer.x * 0.35;

    for (let i = 0; i < current.length; i += 3) {
      screen.set(project(current[i], current[i + 1], current[i + 2], rx, ry, view.scale, view.x, view.y), i);
    }

    ctx.clearRect(0, 0, W, H);
    drawGuides(t);

    // Group lines by depth so near lines are darker than far ones.
    const layers = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    function edge(a, b) {
      const z = (screen[a + 2] + screen[b + 2]) / 2;
      const n = Math.max(0, Math.min(3, Math.floor((z + 1.2) / 0.6)));
      layers[n].moveTo(screen[a], screen[a + 1]);
      layers[n].lineTo(screen[b], screen[b + 1]);
    }
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i = (r * COLS + c) * 3;
        if (c % 2 === 0 && r < ROWS - 1) edge(i, i + COLS * 3);
        if (r % 2 === 0) edge(i, (r * COLS + (c + 1) % COLS) * 3);
      }
    }
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 1;
    [0.75, 0.48, 0.26, 0.12].forEach((a, n) => {
      ctx.globalAlpha = a * view.alpha;
      ctx.stroke(layers[n]);
    });

    // "Thoughts": bright pulses travelling over the surface.
    ctx.fillStyle = colors.accent;
    for (let k = 0; k < 14; k++) {
      const row = (k * 7) % ROWS;
      const col = Math.floor(t * (5 + k % 4) + k * 11) % COLS;
      for (let tail = 0; tail < 4; tail++) {
        const i = (row * COLS + (col - tail + COLS) % COLS) * 3;
        ctx.globalAlpha = (1 - tail * 0.24) * view.alpha;
        ctx.beginPath();
        ctx.arc(screen[i], screen[i + 1], 3 - tail * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  // Drafting marks around the shape: dashed orbits and crosshair.
  function drawGuides(t) {
    const R = view.scale * 1.55;
    ctx.save();
    ctx.translate(view.x, view.y);
    ctx.strokeStyle = colors.line;
    ctx.globalAlpha = 0.22 * view.alpha;
    ctx.setLineDash([4, 7]);
    ctx.lineDashOffset = -t * 8;
    ctx.beginPath();
    ctx.ellipse(0, 0, R, R * 0.32, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([x, y]) => {
      ctx.moveTo(x * R * 0.86, y * R * 0.86);
      ctx.lineTo(x * R, y * R);
    });
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- Card icons ---------- */
  const icons = [...document.querySelectorAll('.icon')].map((el, i) => ({
    el, ctx: el.getContext('2d'), solid: solids[el.dataset.solid], offset: i
  }));

  function drawIcons(time) {
    icons.forEach(({ el, ctx: c, solid, offset }) => {
      const box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > H) return;
      const fast = el.closest('.card').matches(':hover, :focus') ? 3 : 1;
      const a = reduced ? 0.6 : (time / 1800) * fast + offset;
      const pts = solid.pts.map(p => project(p[0], p[1], p[2], 0.45, a, 23, 28, 28));
      c.clearRect(0, 0, 56, 56);
      c.strokeStyle = colors.line;
      c.lineWidth = 1.3;
      c.beginPath();
      solid.edges.forEach(([i, j]) => {
        c.moveTo(pts[i][0], pts[i][1]);
        c.lineTo(pts[j][0], pts[j][1]);
      });
      c.stroke();
      c.fillStyle = colors.accent;
      pts.forEach(p => c.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3));
    });
  }

  function frame(time) {
    drawShape(time);
    drawIcons(time);
    requestAnimationFrame(frame);
  }

  /* ---------- Events ---------- */
  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    fit(stage, W, H);
    icons.forEach(i => fit(i.el, 56, 56));
  }

  // The active section is the one crossing the middle of the screen.
  function onScroll() {
    const mid = window.innerHeight / 2;
    section = sections.filter(s => s.getBoundingClientRect().top <= mid).pop() || sections[0];
  }

  window.addEventListener('resize', resize);
  window.addEventListener('scroll', onScroll, { passive: true });

  window.addEventListener('pointermove', e => {
    if (drag) {
      spin.vy = (e.clientX - drag.x) * 0.006;
      spin.vx = (e.clientY - drag.y) * 0.006;
      spin.y += spin.vy;
      spin.x += spin.vx;
      drag = { x: e.clientX, y: e.clientY };
    } else if (!reduced && e.pointerType === 'mouse') {
      pointer.x = e.clientX / W - 0.5;
      pointer.y = e.clientY / H - 0.5;
    }
  });
  window.addEventListener('pointerdown', e => {
    // Drag only with a mouse, and only near the shape, so text stays selectable.
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('a, button, input, textarea, label, article, li, p, h1, h2, h3')) return;
    if (Math.hypot(e.clientX - view.x, e.clientY - view.y) > view.scale * 1.6) return;
    e.preventDefault();
    drag = { x: e.clientX, y: e.clientY };
  });
  ['pointerup', 'pointercancel', 'blur'].forEach(n => window.addEventListener(n, () => { drag = null; }));

  document.querySelectorAll('.card').forEach(card => {
    const on = () => { hoverShape = card.dataset.morph; };
    const off = () => {
      hoverShape = null;
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    };
    card.addEventListener('pointerenter', on);
    card.addEventListener('focus', on);
    card.addEventListener('pointerleave', off);
    card.addEventListener('blur', off);
    card.addEventListener('pointermove', e => {
      if (reduced) return;
      const b = card.getBoundingClientRect();
      card.style.setProperty('--ry', ((e.clientX - b.left) / b.width - 0.5) * 12 + 'deg');
      card.style.setProperty('--rx', (0.5 - (e.clientY - b.top) / b.height) * 12 + 'deg');
    });
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  const themeBtn = document.querySelector('.theme-btn');
  function setTheme(theme) {
    root.dataset.theme = theme;
    themeBtn.textContent = theme === 'dark' ? 'Paper mode' : 'Blueprint mode';
    readColors();
  }
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch (e) {}
    setTheme(next);
  });

  const menuBtn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  function toggleMenu(open) {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
  }
  menuBtn.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.tagName === 'A') toggleMenu(false); });

  // No server yet: open the visitor's email app with the message filled in.
  document.getElementById('contact-form').addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(e.target);
    const subject = encodeURIComponent('Project enquiry from ' + data.get('name'));
    const body = encodeURIComponent(data.get('message') + '\n\nReply to: ' + data.get('email'));
    location.href = `mailto:hello@thinkssolutions.example?subject=${subject}&body=${body}`;
    e.target.querySelector('.form-note').textContent = 'Opening your email app to send the message.';
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  setTheme(root.dataset.theme || 'light');
  resize();
  onScroll();
  requestAnimationFrame(frame);
})();
