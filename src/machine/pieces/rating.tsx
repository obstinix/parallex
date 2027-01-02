import type { CSSProperties } from 'react';
import { starsAt } from '../layout.ts';
import styles from './pieces.module.css';

type Props = { value: number; pace: number; drop: number; size: number };

const star = Array.from({ length: 10 }, (_, index) => {
  const turn = -Math.PI / 2 + (index * Math.PI) / 5;
  const far = index % 2 ? 0.54 : 1;
  return `${(Math.cos(turn) * far * 40).toFixed(2)} ${(Math.sin(turn) * far * 40).toFixed(2)}`;
}).join('L');

export const Rating = ({ value, pace, drop, size }: Props) => (
  <span className={styles.rating}>
    {starsAt(5, pace, drop).map(([x, y], index) => (
      <svg
        key={index}
        viewBox="-50 -50 100 100"
        data-lit={index < value || undefined}
        style={{ width: size, height: size, translate: `${x - size / 2}px ${y - size / 2}px` } as CSSProperties}
        aria-hidden="true"
      >
        <path d={`M${star}Z`} />
      </svg>
    ))}
  </span>
);
