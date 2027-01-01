'use client';

import Link from 'next/link';
import { type ComponentProps, type PointerEvent, type ReactNode, useRef, useState } from 'react';
import { useField, useMagnet } from '@/field/provider.tsx';
import styles from './button.module.css';

type Look = 'primary' | 'secondary';

function useEdge() {
  const field = useField();
  return {
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const box = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty('--edge-x', `${event.clientX - box.left}px`);
      event.currentTarget.style.setProperty('--edge-y', `${event.clientY - box.top}px`);
    },
    onPointerDown(event: PointerEvent<HTMLElement>) {
      field?.ring(event.clientX, event.clientY, 0.8);
    },
  };
}

export function ButtonLink({ href, children, look = 'primary' }: { href: string; children: ReactNode; look?: Look }) {
  const edge = useEdge();
  const root = useRef<HTMLAnchorElement>(null);
  const [near, setNear] = useState(false);
  useMagnet(root, (element) => [
    { element, x: 0.06, strength: 52 },
    { element, x: 0.94, strength: -52 },
  ], near ? 1 : 0.14);
  return (
    <Link ref={root} href={href} className={`${styles.button} ${styles[look]}`} data-clear="5" data-clear-radius="999" data-clear-pile="14" onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} {...edge}>
      {children}
    </Link>
  );
}

export function Button({ look = 'secondary', ...props }: ComponentProps<'button'> & { look?: Look }) {
  const edge = useEdge();
  return <button type="button" {...props} {...edge} className={`${styles.button} ${styles[look]}`} />;
}
