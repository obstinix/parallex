'use client';

import Link from 'next/link';
import { arrangementOf } from '@/catalogue/arrange.ts';
import type { Entry } from './search.ts';
import { useGrow } from '@/ui/grow.ts';
import styles from './kin.module.css';

function One({ entry }: { entry: Entry }) {
  const grow = useGrow(entry.id);
  return (
    <li data-grows>
      <Link href={`/components/${entry.id}/`} prefetch={false} {...grow}>
        <span className={styles.still} data-grown data-boxed={arrangementOf(entry.id).boxed || undefined}>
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

export const Kin = ({ entries }: { entries: Entry[] }) => (
  <ul className={styles.kin}>
    {entries.map((entry) => (
      <One key={entry.id} entry={entry} />
    ))}
  </ul>
);
