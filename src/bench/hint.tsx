import type { CSSProperties } from 'react';
import { bezier } from '@/motion/springs.ts';
import styles from './hint.module.css';
import { springResponse } from './spring-curve.ts';

export type HintFor = { x: number; y: number } & (
  | { kind: 'colour'; colour: string }
  | { kind: 'curve'; curve: string }
  | { kind: 'spring' }
);

const WIDE = 200;
const HIGH = 72;

export function Hint({ hint, stiffness, damping }: { hint: HintFor; stiffness: number; damping: number }) {
  const place = { '--x': `${hint.x}px`, '--y': `${hint.y}px` } as CSSProperties;
  if (hint.kind === 'colour') {
    return (
      <div className={styles.hint} style={place} aria-hidden="true">
        <span className={styles.swatch} style={{ background: hint.colour }} />
      </div>
    );
  }
  if (hint.kind === 'curve') {
    const numbers = hint.curve.split(',').map(Number) as unknown as [number, number, number, number];
    const ease = bezier(numbers);
    const points = Array.from({ length: 41 }, (_, i) => [i / 40, ease(i / 40)] as [number, number]);
    return (
      <div className={styles.hint} style={place} aria-hidden="true">
        <Curve points={points} longest={1} />
      </div>
    );
  }
  const { points, settled, overshoot } = springResponse(stiffness, damping);
  return (
    <div className={styles.hint} style={place} aria-hidden="true">
      <Curve points={points} longest={points.at(-1)![0]} />
      <p>
        Settles in {settled.toFixed(2)} s{overshoot > 0.002 ? `, overshoots ${(overshoot * 100).toFixed(1)}%` : ''}
      </p>
    </div>
  );
}

function Curve({ points, longest }: { points: [number, number][]; longest: number }) {
  const top = Math.max(1, ...points.map((point) => point[1]));
  const y = (value: number) => HIGH - (value / top) * (HIGH - 4) - 2;
  const path = points.map(([time, value]) => `${((time / longest) * WIDE).toFixed(1)},${y(value).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${WIDE} ${HIGH}`} width={WIDE} height={HIGH}>
      <line x1="0" x2={WIDE} y1={y(1)} y2={y(1)} className={styles.goal} />
      <polyline points={path} className={styles.path} />
    </svg>
  );
}
