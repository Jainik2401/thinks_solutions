'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { mount } from '@/lib/three-kit';
import { candleFeed, average } from '@/lib/market';
import { candleRow, ribbon } from '@/lib/candles';

const COUNT = 44;
const STEP = 0.34;

// A living "city" of candlesticks that keeps building itself.
export default function HeroMarket() {
  const stage = useRef(null);

  useEffect(() => {
    const pointer = { x: 0, y: 0 };
    const onMove = (e) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onMove);

    const cleanup = mount(stage.current, (scene, camera) => {
      const world = new THREE.Group();
      scene.add(world);
      scene.fog = new THREE.Fog(0x050b1a, 14, 30);

      // The front row carries the signals. Rows behind give it depth.
      const rows = [0, 1, 2, 3, 4].map((r) => {
        const next = candleFeed(11 + r * 97);
        const candles = Array.from({ length: COUNT }, next);
        const row = candleRow(COUNT, { width: 0.22, dim: r ? 0.55 - r * 0.09 : 1 });
        row.group.position.z = -r * 1.5;
        world.add(row.group);
        return { ...row, next, candles };
      });

      const grid = new THREE.GridHelper(40, 60, 0x1c3f80, 0x10254d);
      grid.position.y = -2.4;
      world.add(grid);

      const marker = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 16), new THREE.MeshBasicMaterial({ color: 0xffd08a }));
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.018, 12, 64), marker.material);
      world.add(marker, halo);

      let line = null;
      let ticks = 0;
      const x = (i) => (i - COUNT / 2) * STEP;
      const y = (price) => (price - 100) * 0.16 - 0.4;

      const redraw = () => {
        rows.forEach((row) => row.set(row.candles, x, y));
        const front = rows[0].candles;
        const mean = average(front, 8);
        if (line) {
          world.remove(line);
          line.geometry.dispose();
          line.material.dispose();
        }
        line = ribbon(mean.map((v, i) => new THREE.Vector3(x(i), y(v), 0.35)), 0xffd08a, 0.022);
        world.add(line);
      };
      redraw();

      return (time) => {
        const wanted = Math.floor(time / 0.9);
        if (wanted > ticks) {
          ticks = wanted;
          rows.forEach((row) => { row.candles.shift(); row.candles.push(row.next()); });
          redraw();
        }
        const slide = -((time / 0.9) % 1) * STEP;
        rows.forEach((row) => { row.group.position.x = slide; });
        line.position.x = slide;

        const last = rows[0].candles[COUNT - 1];
        marker.position.set(x(COUNT - 1) + slide, y(last.close), 0.35);
        halo.position.copy(marker.position);
        halo.scale.setScalar(1 + ((time * 1.2) % 1) * 0.8);

        const wide = camera.aspect > 1;
        world.position.set(wide ? 2.2 : 0, wide ? -1.3 : -1.7, 0);
        const distance = Math.max(12.5, 10 / camera.aspect);
        camera.position.set(pointer.x * 3 - 3, 2.6 - pointer.y * 2, distance);
        camera.lookAt(0, wide ? 0.5 : 1.0, -1.5);
      };
    });

    return () => {
      window.removeEventListener('pointermove', onMove);
      cleanup();
    };
  }, []);

  return <div ref={stage} className="canvas" aria-hidden="true" />;
}
