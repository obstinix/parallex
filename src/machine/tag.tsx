'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { codeOf } from '@/library/code.ts';
import { CopyButton } from '@/ui/copy-button.tsx';
import type { Spot } from './run.ts';
import styles from './tag.module.css';

type Props = { spot: Spot; name: string; id: string | undefined; room: { width: number; height: number }; onSay: (words: string) => void };

const NEED = 64;

export function Tag({ spot, name, id, room }: Props) {
  const { x, y, wide, tall } = spot;
  const below = y - tall / 2 < NEED + 76;
  return (
    <>
      <span className={styles.outline} style={{ left: x - wide / 2, top: y - tall / 2, width: wide, height: tall }} aria-hidden="true" />
      <div
        className={styles.tag}
        data-tag
        data-below={below || undefined}
        style={{ '--x': `${x}px`, '--y': `${below ? y + tall / 2 : y - tall / 2}px`, '--room': `${room.width}px` } as CSSProperties}
      >
        <span>{name}</span>
        {id ? (
          <>
            <Link href={`/components/${id}/`} tabIndex={-1}>Open</Link>
            <CopyButton wide text={() => codeOf(id)} label="Copy code" />
          </>
        ) : null}
      </div>
    </>
  );
}
