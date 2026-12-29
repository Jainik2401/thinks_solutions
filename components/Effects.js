'use client';
import { useEffect } from 'react';

// Page-wide motion: scroll reveals, progress bar, cursor glow and magnetic buttons.
export default function Effects() {
  useEffect(() => {
    const root = document.documentElement;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    root.classList.add('motion');

    const onScroll = () => {
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty('--progress', max ? window.scrollY / max : 0);
    };
    const onMove = (e) => {
      root.style.setProperty('--cx', `${e.clientX}px`);
      root.style.setProperty('--cy', `${e.clientY}px`);
    };

    const fine = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
    const magnets = fine ? [...document.querySelectorAll('.magnetic')] : [];
    const pull = (e) => {
      const b = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.translate =
        `${(e.clientX - b.left - b.width / 2) * 0.2}px ${(e.clientY - b.top - b.height / 2) * 0.35}px`;
    };
    const release = (e) => { e.currentTarget.style.translate = ''; };
    magnets.forEach((m) => {
      m.addEventListener('pointermove', pull);
      m.addEventListener('pointerleave', release);
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove);
    onScroll();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      magnets.forEach((m) => {
        m.removeEventListener('pointermove', pull);
        m.removeEventListener('pointerleave', release);
      });
    };
  }, []);

  return (
    <>
      <div className="progress" aria-hidden="true" />
      <div className="glow" aria-hidden="true" />
    </>
  );
}
