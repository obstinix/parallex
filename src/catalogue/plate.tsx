'use client';

import Link from 'next/link';
import { type CSSProperties, memo } from 'react';
import { codeOf } from '@/library/code.ts';
import type { Entry } from '@/library/search.ts';
import { TrayButton } from '@/tray/tray-button.tsx';
import { CopyButton } from '@/ui/copy-button.tsx';
import { useGrow } from '@/ui/grow.ts';
import { arrangementOf } from './arrange.ts';
import type { Place } from './pack.ts';
import styles from './plate.module.css';
import { PHONE, Running } from './running.tsx';

type Props = { entry: Entry; live: boolean; wide: Place; medium: Place; eager: boolean };

const spot = ({ column, span, row, rows }: Place) => `${row} / ${column} / span ${rows} / span ${span}`;

export const Plate = memo(function Plate({ entry, live, wide, medium, eager }: Props) {
  const { id, name } = entry;
  const { phone, boxed } = arrangementOf(id);
  const grow = useGrow(id);
  const place = {
    '--wide': spot(wide),
    '--medium': spot(medium),
    '--phone-tall': `var(--show-${phone})`,
    '--shared': `piece-${id}`,
  } as CSSProperties;

  return (
    <article id={id} className={styles.plate} style={place} data-plate={id} data-grows>
      <div className={styles.show} data-grown data-boxed={boxed || undefined}>
        {(['day', 'night'] as const).map((ground) => (
          <picture key={ground} data-only={ground}>
            <source media={PHONE} srcSet={`/stills/${id}.phone.${ground}.webp 1.5x`} />
            <source srcSet={`/stills/${id}.wide.${ground}.webp 1.5x`} />
            <img src={`/stills/${id}.wide.${ground}.webp`} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
          </picture>
        ))}
        {live ? <Running id={id} name={name} /> : null}
        <Link href={`/components/${id}/`} prefetch={false} className={styles.cover} {...grow} tabIndex={-1} aria-hidden="true" />
      </div>
      <div className={styles.foot}>
        <h3>
          <Link href={`/components/${id}/`} prefetch={false} {...grow}>{name}</Link>
        </h3>
        <div className={styles.actions}>
          <CopyButton text={() => codeOf(id)} label={`Copy the code of ${name}`} />
          <TrayButton id={id} name={name} />
        </div>
      </div>
    </article>
  );
});
