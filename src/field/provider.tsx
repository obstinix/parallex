'use client';

import { createContext, type ReactNode, type RefObject, useContext, useEffect, useRef, useState } from 'react';
import { createField, type Field, type Magnet, type Pole } from './field.ts';
import styles from './provider.module.css';

const FieldContext = createContext<Field | null>(null);

export const useField = () => useContext(FieldContext);

export function FieldProvider({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [field, setField] = useState<Field | null>(null);

  useEffect(() => {
    const made = createField(canvas.current!);
    setField(made);
    const waiting = requestAnimationFrame(() => setTimeout(() => void made.begin(), 0));
    return () => {
      cancelAnimationFrame(waiting);
      made.dispose();
    };
  }, []);

  return (
    <FieldContext value={field}>
      <canvas ref={canvas} className={styles.field} aria-hidden="true" />
      {(['day', 'night'] as const).map((ground) => (
        <picture key={ground} className={styles.still} data-only={ground}>
          <source media="(max-aspect-ratio: 1/1)" srcSet={`/stills/field.tall.${ground}.webp`} />
          <img src={`/stills/field.wide.${ground}.webp`} alt="" loading="lazy" decoding="async" />
        </picture>
      ))}
      {children}
    </FieldContext>
  );
}

export function useSheet(on = true) {
  const field = useField();
  useEffect(() => {
    if (!on) return;
    field?.setSheet(true);
    return () => field?.setSheet(false);
  }, [field, on]);
}

export function useMagnet(root: RefObject<Element | null>, read: (root: Element) => Pole[], level = 1) {
  const field = useField();
  const magnet = useRef<Magnet>(null);
  const reader = useRef(read);

  useEffect(() => {
    reader.current = read;
  });

  useEffect(() => {
    if (!field) return;
    const made = field.magnet(() => (root.current ? reader.current(root.current) : []), 0);
    magnet.current = made;
    return () => made.release();
  }, [field, root]);

  useEffect(() => {
    if (magnet.current) magnet.current.level = level;
  }, [field, level]);
}
