'use client';

import Link from 'next/link';
import { type ReactNode, useRef } from 'react';
import { PHONE, Running } from '@/catalogue/running.tsx';
import { useNear } from './near.ts';
import styles from './piece.module.css';

type Props = { id: string; name: string; className?: string | undefined; children?: ReactNode; cover?: boolean };

export function Piece({ id, name, className = '', children, cover = false }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const near = useNear(root, '80% 0px');
  return (
    <figure className={`${styles.piece} ${className}`}>
      <div ref={root} className={styles.show} data-show data-cover={cover || undefined}>
        {(['day', 'night'] as const).map((ground) => (
          <picture key={ground} data-only={ground}>
            <source media={PHONE} srcSet={`/stills/${id}.phone.${ground}.webp 1.5x`} />
            <source srcSet={`/stills/${id}.wide.${ground}.webp 1.5x`} />
            <img src={`/stills/${id}.wide.${ground}.webp`} alt="" loading="lazy" decoding="async" />
          </picture>
        ))}
        {near ? <Running id={id} name={name} bare /> : null}
        <Link href={`/components/${id}/`} prefetch={false} className={styles.over} tabIndex={-1} aria-hidden="true" />
      </div>
      <figcaption>
        {children}
        <Link href={`/components/${id}/`} prefetch={false}>{name}</Link>
      </figcaption>
    </figure>
  );
}
