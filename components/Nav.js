'use client';
import { useState } from 'react';
import Image from 'next/image';
import logo from '@/public/logo.png';

const links = [
  ['about', 'About'], ['services', 'Services'], ['process', 'Process'],
  ['technologies', 'Technologies'], ['lab', 'Idea engine'], ['faq', 'FAQ'],
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <a href="#home" className="logo">
        <Image src={logo} alt="Thinks Solutions — home" priority sizes="90px" />
      </a>
      <button className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="menu" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
        {links.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        <a className="btn primary small" href="#contact">Let&apos;s talk</a>
      </nav>
    </header>
  );
}
