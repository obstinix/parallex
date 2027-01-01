'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { index } from '../../.generated/index.ts';
import { Preview } from '@/library/preview.tsx';
import { byGroup, type Entry } from '@/library/search.ts';
import styles from './shelf.module.css';

const groups = byGroup(index);

export function Shelf({ onLeave, takeFocus = false }: { onLeave?: () => void; takeFocus?: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  const [shown, setShown] = useState<Entry>(groups[0]![1][0]!);
  useEffect(() => {
    if (takeFocus) list.current!.querySelector('a')?.focus();
  }, [takeFocus]);

  return (
    <div className={styles.inside}>
      <ul ref={list} className={styles.groups}>
        {groups.map(([group, entries]) => (
          <li key={group} data-shown={entries.includes(shown) || undefined}>
            <p onPointerEnter={() => setShown(entries[0]!)}>{group}</p>
            <ul>
              {entries.map((entry) => (
                <li key={entry.id}>
                  <Link
                    href={`/components/${entry.id}/`}
                    onPointerEnter={() => setShown(entry)}
                    onFocus={() => setShown(entry)}
                    onClick={onLeave}
                  >
                    {entry.name}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <div className={styles.stage}>
        <Preview id={shown.id} name={shown.name} />
      </div>
    </div>
  );
}
