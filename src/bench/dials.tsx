'use client';

import { type CSSProperties, useId } from 'react';
import styles from './dials.module.css';
import type { Dial } from './types.ts';

type Props = { dials: Dial[]; valueOf: (dial: Dial) => number; onChange: (dial: Dial, value: number) => void };

export function Dials({ dials, valueOf, onChange }: Props) {
  return (
    <div className={styles.dials}>
      {dials.map((dial) => (
        <Slider key={dial.prop} dial={dial} value={valueOf(dial)} onChange={(value) => onChange(dial, value)} />
      ))}
    </div>
  );
}

function Slider({ dial, value, onChange }: { dial: Dial; value: number; onChange: (value: number) => void }) {
  const id = useId();
  const along = (value - dial.min) / (dial.max - dial.min);
  return (
    <div className={styles.dial}>
      <label htmlFor={id}>{dial.name}</label>
      <output htmlFor={id}>
        {value}
        {dial.unit ? ` ${dial.unit}` : ''}
      </output>
      <input
        id={id}
        type="range"
        min={dial.min}
        max={dial.max}
        step={dial.step}
        value={value}
        style={{ '--along': along } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
