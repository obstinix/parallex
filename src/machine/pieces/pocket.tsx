import styles from './pieces.module.css';

export const Pocket = () => (
  <svg viewBox="-88 -66 176 132" className={styles.pocket} aria-hidden="true">
    <path d="M-80-58Q0-46 80-58L72 26Q70 38 60 44L8 64q-8 3-16 0l-52-20q-10-6-12-18Z" className={styles.hide} />
    <path d="M-80-58Q0-46 80-58l-2 21Q0-25-78-37Z" className={styles.hem} />
    <path d="M-77-40Q0-28 77-40M-76-33Q0-21 76-33" className={styles.stitch} />
    <path d="M-71-27-65 24q2 9 9 13L-7 56q7 2 14 0l49-19q7-4 9-13l6-51" className={styles.stitch} />
    <path d="M-30-8Q0 30 30-8M-36 2Q0 42 36 2" className={styles.stitch} />
    <circle cx="-73" cy="-48" r="4.5" className={styles.rivet} />
    <circle cx="73" cy="-48" r="4.5" className={styles.rivet} />
  </svg>
);
