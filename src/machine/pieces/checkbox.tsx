import type { ReactNode } from 'react';
import styles from './pieces.module.css';

export const Checkbox = ({ checked, children }: { checked: boolean; children: ReactNode }) => (
  <span className={styles.check} data-checked={checked || undefined}>
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1.5" y="1.5" width="37" height="37" rx="10" />
      <path d="m10.5 20.8 6.6 6.8L30 12.6" pathLength="1" />
    </svg>
    <span>{children}</span>
  </span>
);
