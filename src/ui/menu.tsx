'use client';

import Link from 'next/link';
import { type PointerEvent, useEffect, useRef } from 'react';
import { GroundSwitch } from './ground-switch.tsx';
import { Icon } from './icons.tsx';
import { Wordmark } from './mark.tsx';
import styles from './menu.module.css';
import { places } from './places.ts';

const THROW = 0.5;

export function Menu({ asked, path }: { asked: number; path: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const grip = useRef<{ from: number; at: number; y: number; speed: number } | null>(null);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, [asked]);

  const shut = () => dialog.current?.close();

  const slide = (y: number) => dialog.current!.style.setProperty('--down', `${y}px`);

  const grab = (event: PointerEvent<HTMLDialogElement>) => {
    grip.current = { from: event.clientY, at: event.timeStamp, y: 0, speed: 0 };
  };

  const drag = (event: PointerEvent<HTMLDialogElement>) => {
    const held = grip.current;
    if (!held) return;
    const y = Math.max(0, event.clientY - held.from);
    if (y > 6 && !dialog.current!.hasAttribute('data-held')) {
      dialog.current!.setAttribute('data-held', '');
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    held.speed = (y - held.y) / Math.max(1, event.timeStamp - held.at);
    held.y = y;
    held.at = event.timeStamp;
    slide(y);
  };

  const letGo = () => {
    const held = grip.current;
    grip.current = null;
    dialog.current!.removeAttribute('data-held');
    if (held && (held.speed > THROW || held.y > window.innerHeight * 0.28)) shut();
    slide(0);
  };

  return (
    <dialog
      ref={dialog}
      className={styles.menu}
      aria-label="Menu"
      onPointerDown={grab}
      onPointerMove={drag}
      onPointerUp={letGo}
      onPointerCancel={letGo}
    >
      <div className={styles.top}>
        <Link href="/" onClick={shut} aria-label="Parallex, home">
          <Wordmark />
        </Link>
        <button type="button" aria-label="Close menu" onClick={shut}>
          <Icon name="close" />
        </button>
      </div>
      <nav aria-label="Site">
        <ul>
          {places.map(({ href, name }) => (
            <li key={href}>
              <Link href={href} prefetch={false} onClick={shut} aria-current={path.startsWith(href) ? 'page' : undefined}>
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.foot}>
        <GroundSwitch named />
      </div>
      <span className={styles.handle} aria-hidden="true" />
    </dialog>
  );
}
