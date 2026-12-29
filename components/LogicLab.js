'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { mount } from '@/lib/three-kit';
import { series, strategies } from '@/lib/market';
import { candleRow, ribbon, UP, DOWN } from '@/lib/candles';

const COUNT = 60;

// Change a rule and see where its buy and sell signals land in 3D.
export default function LogicLab() {
  const stage = useRef(null);
  const [key, setKey] = useState('trend');
  const [length, setLength] = useState(15);
  const [market, setMarket] = useState(5);
  const candles = useMemo(() => series(market * 131, COUNT), [market]);
  const result = useMemo(() => strategies[key].run(candles, length), [candles, key, length]);
  const data = useRef({ candles, result });

  useEffect(() => { data.current = { candles, result }; }, [candles, result]);

  useEffect(() => {
    const el = stage.current;
    const pointer = { x: 0 };
    const onMove = (e) => {
      const box = el.getBoundingClientRect();
      pointer.x = (e.clientX - box.left) / box.width - 0.5;
    };
    el.addEventListener('pointermove', onMove);

    const cleanup = mount(el, (scene, camera) => {
      const world = new THREE.Group();
      scene.add(world);
      const row = candleRow(COUNT, { width: 0.14 });
      world.add(row.group);
      const grid = new THREE.GridHelper(14, 28, 0x1c3f80, 0x10254d);
      grid.position.y = -2.7;
      world.add(grid);
      const extras = new THREE.Group();
      world.add(extras);

      const arrow = new THREE.ConeGeometry(0.15, 0.32, 4);
      const stick = new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8);
      const buy = new THREE.MeshBasicMaterial({ color: 0x35e0a1, toneMapped: false });
      const sell = new THREE.MeshBasicMaterial({ color: 0xff4d6d, toneMapped: false });
      let drawn = null;
      let started = 0;

      function redraw({ candles: list, result: run }) {
        extras.traverse((o) => { if (o.userData.own) { o.geometry.dispose(); o.material.dispose(); } });
        extras.clear();
        const low = Math.min(...list.map((c) => c.low));
        const high = Math.max(...list.map((c) => c.high));
        const x = (i) => (i - COUNT / 2) * 0.19;
        const y = (p) => ((p - low) / (high - low)) * 3.8 - 1.9;
        row.set(list, x, y);
        run.lines.forEach((values, n) => {
          const tube = ribbon(values.map((v, i) => new THREE.Vector3(x(i), y(v), 0.2)), n ? DOWN : 0x9fc4ff, 0.018);
          tube.userData.own = true;
          extras.add(tube);
        });
        run.signals.forEach(({ i, buy: isBuy }) => {
          const marker = new THREE.Group();
          const head = new THREE.Mesh(arrow, isBuy ? buy : sell);
          const tail = new THREE.Mesh(stick, isBuy ? buy : sell);
          head.rotation.z = isBuy ? 0 : Math.PI;
          tail.position.y = isBuy ? -0.35 : 0.35;
          marker.add(head, tail);
          marker.position.set(x(i), isBuy ? y(list[i].low) - 0.65 : y(list[i].high) + 0.65, 0.2);
          marker.userData = { i, y: marker.position.y };
          extras.add(marker);
        });
      }

      return (time) => {
        if (data.current !== drawn) {
          drawn = data.current;
          started = time;
          redraw(drawn);
        }
        extras.children.forEach((o) => {
          if (o.userData.i === undefined) return;
          // Markers pop in one by one, from left to right.
          const grow = Math.min(1, Math.max(0, (time - started) * 2.2 - o.userData.i / 30));
          o.scale.setScalar(time ? grow : 1);
          o.position.y = o.userData.y + Math.sin(time * 2 + o.userData.i) * 0.04;
        });
        world.rotation.y = -0.22 + pointer.x * 0.7;
        const distance = Math.max(11, 12.5 / camera.aspect);
        camera.position.set(0, distance * 0.16, distance);
        camera.lookAt(0, -0.2, 0);
      };
    });

    return () => {
      el.removeEventListener('pointermove', onMove);
      cleanup();
    };
  }, []);

  const buys = result.signals.filter((s) => s.buy).length;

  return (
    <div className="lab">
      <div className="controls">
        <fieldset>
          <legend>Rule</legend>
          {Object.entries(strategies).map(([id, s]) => (
            <button type="button" key={id} aria-pressed={key === id} onClick={() => setKey(id)}>{s.name}</button>
          ))}
        </fieldset>
        <label>
          {strategies[key].label}: <b>{length}</b>
          <input type="range" min="6" max="30" value={length} onChange={(e) => setLength(Number(e.target.value))} />
        </label>
        <button type="button" className="ghost" onClick={() => setMarket((m) => m + 1)}>New market ↻</button>
      </div>
      <p className="rule"><code>{strategies[key].rule(length)}</code></p>
      <div ref={stage} className="lab-stage" role="img" aria-label={`3D chart with ${buys} buy and ${result.signals.length - buys} sell signals`} />
      <p className="legend" aria-live="polite">
        <span className="buy">▲ {buys} buy</span>
        <span className="sell">▼ {result.signals.length - buys} sell</span>
        <span>Simulated data. Signals are not results or advice.</span>
      </p>
    </div>
  );
}
