'use client';

import styles from './ground-switch.module.css';
import { setGround, useGround } from './ground.ts';
import { Icon } from './icons.tsx';

export function GroundSwitch({ named = false }: { named?: boolean }) {
  const night = useGround() === 'night';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={night}
      aria-label="Night"
      className={styles.ground}
      onClick={() => setGround(night ? 'day' : 'night')}
    >
      <Icon name="ground" />
      {named ? <span aria-hidden="true">{night ? 'Night' : 'Day'}</span> : null}
    </button>
  );
}
