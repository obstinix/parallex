'use client';

import Link from 'next/link';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { codeOf } from '@/library/code.ts';
import type { Entry } from '@/library/search.ts';
import type { Recorded } from '@/stage/runtime.ts';
import { TrayButton } from '@/tray/tray-button.tsx';
import { CopyButton } from '@/ui/copy-button.tsx';
import { useGround } from '@/ui/ground.ts';
import { useGrow } from '@/ui/grow.ts';
import { arrangementOf } from './arrange.ts';
import styles from './plate.module.css';

const PHONE = '(width < 760px)';
const SETTLE = 420;

function Running({ id, name }: { id: string; name: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const ground = useGround();
  const shown = useRef(ground);
  const [ready, setReady] = useState(false);
  const { boxed, scrolls } = arrangementOf(id);

  useEffect(() => {
    shown.current = ground;
    frame.current!.contentWindow?.stage?.ground(ground);
  }, [ground]);

  useEffect(() => {
    const element = frame.current!;
    const quit = new AbortController();
    let waiting: ReturnType<typeof setTimeout> | undefined;

    const scrub = () => {
      const box = element.getBoundingClientRect();
      const room = innerHeight * 0.62;
      const passed = (innerHeight * 0.84 - box.top - box.height / 2) / room;
      element.contentWindow?.stage?.scrub(Math.min(1, Math.max(0, passed)));
    };

    const act = async () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const view = matchMedia(PHONE).matches ? 'phone' : 'wide';
      const answer = await fetch(`/stills/${id}.${view}.json`, { signal: quit.signal }).catch(() => null);
      if (!answer?.ok) return;
      const take = (await answer.json()) as Recorded[];
      waiting = setTimeout(() => {
        if (!element.matches(':hover')) void element.contentWindow?.stage?.perform(take);
      }, SETTLE);
    };

    const begin = () => {
      const stage = element.contentWindow?.stage;
      if (!stage) return;
      stage.ground(shown.current);
      if (scrolls) {
        scrub();
        addEventListener('scroll', scrub, { passive: true, signal: quit.signal });
      } else void act();
      setReady(true);
    };

    element.addEventListener('load', begin, { signal: quit.signal });
    return () => {
      clearTimeout(waiting);
      quit.abort();
    };
  }, [id, scrolls]);

  return (
    <iframe
      ref={frame}
      className={styles.frame}
      data-ready={ready || undefined}
      data-scrolls={scrolls || undefined}
      src={`/stage/${id}/react.html${boxed ? '' : '?bare'}`}
      title={`${name}, running`}
      tabIndex={-1}
    />
  );
}

type Props = { entry: Entry; live: boolean; loose: boolean; eager: boolean };

export function Plate({ entry, live, loose, eager }: Props) {
  const { id, name } = entry;
  const { wide, medium, phone, boxed } = arrangementOf(id);
  const grow = useGrow(id);
  const spot = ([column, span]: readonly unknown[]) => (loose ? `span ${span}` : `${column} / span ${span}`);
  const place = {
    '--wide': spot(wide),
    '--wide-rows': `span ${wide[3] ?? 1}`,
    '--wide-tall': wide[2] === 'fill' && !loose ? 'auto' : `var(--show-${wide[2] === 'fill' ? 'full' : wide[2]})`,
    '--medium': spot(medium),
    '--medium-tall': `var(--show-${medium[2]})`,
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
}
