'use client';
import { useEffect } from 'react';

// Scroll reveals, and the statement text that lights up word by word.
export default function Effects() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    document.documentElement.classList.add('motion');

    const words = [...document.querySelectorAll('.statement span')];
    const block = document.querySelector('.statement p');
    const onScroll = () => {
      const top = block.getBoundingClientRect().top;
      const lit = ((window.innerHeight * 0.85 - top) / (window.innerHeight * 0.55)) * words.length;
      words.forEach((w, i) => w.classList.toggle('lit', i < lit));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return null;
}
