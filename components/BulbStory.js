'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { mount, scrollProgress } from '@/lib/three-kit';
import { makeBulb } from '@/lib/bulb';
import { chapters } from '@/lib/content';

const smooth = THREE.MathUtils.smoothstep;
const mix = THREE.MathUtils.lerp;

// A tall section with a pinned 3D bulb that comes apart and reassembles on scroll.
export default function BulbStory() {
  const section = useRef(null);
  const stage = useRef(null);

  useEffect(() => {
    const el = section.current;
    const screens = [...el.querySelectorAll('.screen')];
    const dots = [...el.querySelectorAll('.dots i')];

    // Show the text that matches the scroll position.
    const onScroll = () => {
      const index = Math.min(screens.length - 1, Math.floor(scrollProgress(el) * screens.length));
      screens.forEach((s, i) => s.classList.toggle('on', i === index));
      dots.forEach((d, i) => d.classList.toggle('on', i === index));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const cleanup = mount(stage.current, (scene, camera) => {
      const bulb = makeBulb();
      scene.add(bulb.group);
      let shown = 0;
      return (time, ease) => {
        shown += (scrollProgress(el) - shown) * ease;
        const p = shown;
        const wide = camera.aspect > 1;
        camera.position.z = wide ? 11 : Math.max(12, 6.6 / camera.aspect);

        // 0 = headline, 1 = fully apart.
        const apart = smooth(p, 0.18, 0.34) * (1 - smooth(p, 0.76, 0.88));
        const intro = 1 - smooth(p, 0.04, 0.2);
        bulb.glass.position.y = apart * 1.3;
        bulb.core.position.y = -apart * 0.35;
        bulb.base.position.y = -apart * 1.0;
        bulb.glass.rotation.z = apart * 0.12;
        bulb.base.rotation.y = time * 0.5 + p * 12;

        // Move aside for the text on wide screens; sit below the headline at first.
        const aside = wide ? 1.35 * (1 - intro) : 0;
        bulb.group.position.x = aside;
        bulb.group.position.y = wide ? mix(0, -1.15, intro) : mix(0.75, -0.7, intro);
        bulb.group.scale.setScalar(mix(wide ? 1 - apart * 0.16 : 0.9 - apart * 0.06, wide ? 0.84 : 0.8, intro));
        bulb.group.rotation.y = Math.sin(time * 0.5) * 0.4 + p * Math.PI * 2;
        bulb.rays.rotation.y = -bulb.group.rotation.y; // rays always face the viewer
        bulb.rays.scale.setScalar(Math.max(0.001, 1 - apart));

        const pulse = 1 + Math.sin(time * 2.4) * 0.08;
        const boost = 1 + smooth(p, 0.45, 0.55) * (1 - smooth(p, 0.62, 0.7)) * 0.8;
        bulb.halo.scale.setScalar(2.6 * pulse * boost);
        bulb.light.intensity = 6 * pulse * boost;
      };
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      cleanup();
    };
  }, []);

  return (
    <section ref={section} className="story" id="home">
      <div className="pin">
        <div ref={stage} className="canvas" aria-hidden="true" />
        <div className="screen headline on">
          <h1>Think <em>bright.</em></h1>
          <p>Software and AI, designed around one good idea.</p>
          <p className="links"><a href="#services">Explore services ›</a><a href="#contact">Start a project ›</a></p>
        </div>
        {chapters.map((c) => (
          <div key={c.kicker} className="screen chapter">
            <p className="kicker">{c.kicker}</p>
            <h2>{c.title}</h2>
            <p>{c.text}</p>
          </div>
        ))}
        <div className="dots" aria-hidden="true">
          {['intro', ...chapters.map((c) => c.kicker)].map((k, i) => <i key={k} className={i ? '' : 'on'} />)}
        </div>
      </div>
    </section>
  );
}
