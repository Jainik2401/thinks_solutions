'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import logo from '@/public/logo.png';

// Listed in the same order as the sections on the page.
const links = [
  ['about', 'About'], ['lab', 'Idea engine'], ['services', 'Services'],
  ['process', 'Process'], ['technologies', 'Technologies'], ['faq', 'FAQ'],
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  // The active link is the last menu section that has passed the middle of the screen.
  useEffect(() => {
    const sections = [...links.map(([id]) => id), 'contact']
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const update = () => {
      const line = window.innerHeight / 2;
      const passed = sections.filter((s) => s.getBoundingClientRect().top <= line);
      setActive(passed.length ? passed[passed.length - 1].id : '');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const current = (id) => (active === id ? 'location' : undefined);
  return (
    <header className="nav">
      <a href="#home" className="logo">
        <Image src={logo} alt="Thinks Solutions — home" priority sizes="90px" />
      </a>
      <button className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="menu" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
        {links.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={current(id)}>{label}</a>)}
        <a className="btn primary small" href="#contact" aria-current={current('contact')}>Let&apos;s talk</a>
      </nav>
    </header>
  );
}
