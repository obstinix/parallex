'use client';

import Link from 'next/link';
import { useGrow } from '@/ui/grow.ts';
import styles from './kin.module.css';

export type Relative = { id: string; name: string; sentence: string; boxed: boolean };

function One({ entry }: { entry: Relative }) {
  const grow = useGrow(entry.id);
  return (
    <li data-grows>
      <Link href={`/components/${entry.id}/`} prefetch={false} {...grow}>
        <span className={styles.still} data-grown data-boxed={entry.boxed || undefined}>
          {(['day', 'night'] as const).map((ground) => (
            <img key={ground} data-only={ground} src={`/stills/${entry.id}.phone.${ground}.webp`} alt="" loading="lazy" decoding="async" />
          ))}
        </span>
        <span className={styles.name}>{entry.name}</span>
        <span className={styles.line}>{entry.sentence}</span>
      </Link>
    </li>
  );
}

export const Kin = ({ entries }: { entries: Relative[] }) => (
  <ul className={styles.kin}>
    {entries.map((entry) => (
      <One key={entry.id} entry={entry} />
    ))}
  </ul>
);
