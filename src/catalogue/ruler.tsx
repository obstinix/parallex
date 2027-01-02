'use client';

import { type CSSProperties, type PointerEvent, useRef, useState } from 'react';
import type { Group } from '../../components/meta.ts';
import type { Entry } from '@/library/search.ts';
import styles from './ruler.module.css';

const REACH = 2.1;
const FOOT = '(width < 1080px)';

const reveal = (id: string) => {
  const plate = document.getElementById(id);
  const box = plate?.getBoundingClientRect();
  if (!box) return;
  const room = innerHeight - 90;
  scrollBy({ top: box.top - 90 - Math.max(0, (room - box.height) / 2), behavior: 'instant' });
};

type Props = { groups: [Group, Entry[]][]; at: string };

export function Ruler({ groups, at }: Props) {
  const root = useRef<HTMLElement>(null);
  const held = useRef(false);
  const [near, setNear] = useState('');
  const count = groups.reduce((sum, [, entries]) => sum + entries.length, 0);
  const named = groups.flatMap(([, entries]) => entries).find((entry) => entry.id === (near || at));

  const measure = (event: PointerEvent) => {
    const across = matchMedia(FOOT).matches;
    const ticks = [...root.current!.querySelectorAll('a')];
    const boxes = ticks.map((tick) => tick.getBoundingClientRect());
    const point = across ? event.clientX : event.clientY;
    const sizes = boxes.map((box) => (across ? box.width : box.height));
    const far = boxes.map((box, index) => (point - (across ? box.left : box.top) - sizes[index]! / 2) / sizes[index]!);
    ticks.forEach((tick, index) => tick.style.setProperty('--near', Math.exp(-((far[index]! / REACH) ** 2)).toFixed(3)));
    const best = far.reduce((low, each, index) => (Math.abs(each) < Math.abs(far[low]!) ? index : low), 0);
    return ticks[best]!.hash.slice(1);
  };

  const read = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' && !held.current) return;
    const id = measure(event);
    if (id === near) return;
    setNear(id);
    if (held.current) reveal(id);
  };

  const leave = () => {
    held.current = false;
    setNear('');
    for (const tick of root.current!.querySelectorAll('a')) tick.style.setProperty('--near', '0');
  };

  return (
    <nav
      ref={root}
      className={styles.ruler}
      aria-label="All components"
      data-reading={near !== '' || undefined}
      style={{ '--count': count + groups.length * 0.8 } as CSSProperties}
      onPointerMove={read}
      onPointerLeave={leave}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        held.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        const id = measure(event);
        setNear(id);
        reveal(id);
      }}
      onPointerUp={(event) => {
        held.current = false;
        if (event.pointerType !== 'mouse') leave();
      }}
      onPointerCancel={leave}
      onClick={(event) => {
        if (event.detail) event.preventDefault();
      }}
      onDragStart={(event) => event.preventDefault()}
    >
      <p className={styles.now} aria-hidden="true">{named?.name}</p>
      <ul className={styles.groups}>
        {groups.map(([group, entries]) => (
          <li key={group}>
            <span className={styles.group}>{group}</span>
            <ul>
              {entries.map((entry) => (
                <li key={entry.id}>
                  <a href={`#${entry.id}`} data-at={entry.id === at || undefined} data-near={entry.id === near || undefined}>
                    <span>{entry.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}
