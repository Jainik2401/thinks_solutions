'use client';
import { services } from '@/lib/content';

// Tells the 3D scene to change shape (null returns to the section's shape).
const morph = (shape) => window.dispatchEvent(new CustomEvent('morph', { detail: shape }));

function move(e) {
  const el = e.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width;
  const y = (e.clientY - box.top) / box.height;
  el.style.setProperty('--mx', `${x * 100}%`);
  el.style.setProperty('--my', `${y * 100}%`);
  el.style.setProperty('--ry', `${(x - 0.5) * 14}deg`);
  el.style.setProperty('--rx', `${(0.5 - y) * 14}deg`);
}

function leave(e) {
  e.currentTarget.style.removeProperty('--rx');
  e.currentTarget.style.removeProperty('--ry');
  morph(null);
}

export default function Services() {
  return (
    <div className="cards">
      {services.map((s) => (
        <div key={s.title} className="reveal">
          <article
            className="card glass"
            tabIndex={0}
            onPointerEnter={() => morph(s.shape)}
            onPointerMove={move}
            onPointerLeave={leave}
            onFocus={() => morph(s.shape)}
            onBlur={() => morph(null)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={s.icon} /></svg>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </article>
        </div>
      ))}
    </div>
  );
}
