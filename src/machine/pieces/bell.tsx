import styles from './pieces.module.css';

export const Bell = () => (
  <svg viewBox="-42 -66 84 132" className={styles.bell} aria-hidden="true">
    <circle r="7" cy="-58" />
    <g className={styles.swing}>
      <path d="M0-58v26" className={styles.cord} />
      <circle r="10" cy="56" className={styles.clapper} />
      <path d="M-8-32C-28-28-23 16-37 38q-3 6 3 6h68q6 0 3-6C23 16 28-28 8-32q-8-3-16 0Z" className={styles.brass} />
      <path d="M-34 36h68" className={styles.lip} />
      <path d="M-16-14c-4 12-5 24-9 36" className={styles.shine} />
    </g>
  </svg>
);
