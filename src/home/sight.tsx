'use client';

import { type PointerEvent, useRef, useState } from 'react';
import { useField, useMagnet, useSheet } from '@/field/provider.tsx';
import { ButtonLink } from '@/ui/button.tsx';
import { useNear } from './near.ts';
import styles from './sight.module.css';

type Spot = { x: number; y: number };

const STEP = 0.03;
const inside = (value: number) => Math.min(0.96, Math.max(0.04, value));

export function Sight() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root, '0px');
  const field = useField();
  const [spots, setSpots] = useState<[Spot, Spot]>([{ x: 0.6, y: 0.34 }, { x: 0.86, y: 0.62 }]);
  useSheet(near);
  useMagnet(root, (element) => [...element.querySelectorAll('[data-pole]')].map((pole, n) => ({ element: pole, strength: n ? -250 : 250 })), near ? 1 : 0);

  const put = (at: number, next: Spot) => {
    setSpots((now) => now.map((spot, n) => (n === at ? { x: inside(next.x), y: inside(next.y) } : spot)) as [Spot, Spot]);
    field?.wake();
  };
  const drag = (event: PointerEvent<HTMLButtonElement>, at: number) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = root.current!.getBoundingClientRect();
    put(at, { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height });
  };

  return (
    <section ref={root} className={styles.sight} aria-labelledby="sight">
      <div className={styles.say} data-clear="18" data-clear-radius="0">
        <h2 id="sight">Under all of it lie iron filings.</h2>
        <ButtonLink href="/field/">Go to the field</ButtonLink>
      </div>
      {spots.map((spot, at) => (
        <button
          key={at}
          type="button"
          className={styles.pole}
          data-pole
          data-clear="3"
          data-clear-radius="999"
          aria-label={`${at ? 'South' : 'North'} pole. Arrow keys move it.`}
          style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }}
          onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
          onPointerMove={(event) => drag(event, at)}
          onKeyDown={(event) => {
            const way = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[event.key];
            if (!way) return;
            event.preventDefault();
            put(at, { x: spot.x + way[0]!, y: spot.y + way[1]! });
          }}
        >
          {at ? '−' : '+'}
        </button>
      ))}
    </section>
  );
}
