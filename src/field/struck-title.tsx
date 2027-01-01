'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import { useField } from './provider.tsx';
import { PAGED, wordPoints } from './shapes.ts';

const KEPT = 560;

export function StruckTitle({ children }: { children: ReactNode }) {
  const field = useField();
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!field?.fresh || field.calm) return;
    field.shape('title', wordPoints(title.current!, 2.6, PAGED, window.scrollY));
    const timer = setTimeout(() => field.dissolve('title'), KEPT);
    return () => {
      clearTimeout(timer);
      field.dissolve('title');
    };
  }, [field]);

  return <h1 ref={title}>{children}</h1>;
}
