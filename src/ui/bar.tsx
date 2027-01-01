'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useField } from '@/field/provider.tsx';
import { barPoints, FIXED } from '@/field/shapes.ts';
import styles from './bar.module.css';
import { setGround, useGround } from './ground.ts';
import { Icon } from './icons.tsx';
import { Wordmark } from './mark.tsx';

const MARKER_SLIVERS = 96;
const places = [
  { href: '/components/', name: 'Components' },
  { href: '/forge/', name: 'Forge' },
  { href: '/docs/', name: 'Docs' },
];

export function Bar() {
  const path = usePathname();
  const ground = useGround();
  const field = useField();
  const bar = useRef<HTMLElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const [section, setSection] = useState('');

  useEffect(() => {
    let last = window.scrollY;
    const follow = () => {
      const now = window.scrollY;
      const sections = [...document.querySelectorAll<HTMLElement>('[data-section]')];
      const passed = sections.filter((element) => element.getBoundingClientRect().top < window.innerHeight * 0.4);
      setSection(passed.at(-1)?.dataset.section ?? '');
      if (Math.abs(now - last) < 6) return;
      setAway(now > last && now > 120);
      last = now;
    };
    follow();
    window.addEventListener('scroll', follow, { passive: true });
    return () => window.removeEventListener('scroll', follow);
  }, [path]);

  useEffect(() => {
    if (!field) return;
    const place = () => {
      const scope = away ? line.current : bar.current;
      const name = scope?.querySelector('[data-current] [data-name]');
      const box = name?.getBoundingClientRect();
      if (!box?.width) return field.dissolve('marker');
      field.shape(
        'marker',
        barPoints({ left: box.left, top: box.bottom + 4, width: box.width, height: 5 }, MARKER_SLIVERS, FIXED),
      );
    };
    const settled = setTimeout(place, away ? 120 : 0);
    window.addEventListener('resize', place);
    document.fonts.ready.then(place);
    return () => {
      clearTimeout(settled);
      window.removeEventListener('resize', place);
    };
  }, [field, path, away, section]);

  const home = path === '/';
  const night = ground === 'night';

  return (
    <>
      <header ref={bar} className={styles.bar} data-away={away || undefined} onFocus={() => setAway(false)}>
        <Link href="/" className={styles.home} data-current={home || undefined} aria-current={home ? 'page' : undefined} data-clear="7">
          <span data-name>
            <Wordmark />
          </span>
        </Link>
        <div className={styles.side} data-clear="2" data-clear-radius="14">
        <nav aria-label="Site" className={styles.places}>
          {places.map(({ href, name }) => {
            const current = path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={styles.place}
                data-current={current || undefined}
                aria-current={path === href ? 'page' : undefined}
              >
                <span data-name>{name}</span>
              </Link>
            );
          })}
        </nav>
        <button
          type="button"
          role="switch"
          aria-checked={night}
          aria-label="Night"
          className={styles.ground}
          onClick={() => setGround(night ? 'day' : 'night')}
        >
          <Icon name="ground" />
        </button>
        </div>
      </header>
      <div ref={line} className={styles.line} data-shown={(away && section !== '') || undefined} aria-hidden="true">
        <span data-current>
          <span data-name>{section}</span>
        </span>
      </div>
    </>
  );
}
