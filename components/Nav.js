import Image from 'next/image';
import logo from '@/public/logo.png';

export default function Nav() {
  return (
    <header className="nav">
      <nav>
        <a href="#home"><Image src={logo} alt="Thinks Solutions — home" priority sizes="60px" /></a>
        <a href="#logic">Logic lab</a>
        <a href="#book">Order book</a>
        <a href="#services">Services</a>
        <a href="#contact" className="pill">Contact</a>
      </nav>
    </header>
  );
}
