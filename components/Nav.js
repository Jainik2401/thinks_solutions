'use client';
import { useState } from 'react';

const links = ['services', 'process', 'solutions', 'about'];

export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <a className="logo" href="#home">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <path d="M16 2 29 9.5v13L16 30 3 22.500v-13zM3 9.500 16 17l13-7.500M16 17v13" />
        </svg>
        thinks<b>solutions</b>
      </a>
      <button className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="menu" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
        {links.map((l) => <a key={l} href={`#${l}`}>{l}</a>)}
        <a className="btn primary small" href="#contact">Let&apos;s talk</a>
      </nav>
    </header>
  );
}
