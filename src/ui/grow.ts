'use client';

import { useRouter } from 'next/navigation';
import type { MouseEvent } from 'react';

const PATIENCE = 450;

const arrived = (id: string) =>
  new Promise<void>((resolve) => {
    const limit = performance.now() + PATIENCE;
    const look = () => {
      if (document.querySelector(`[data-stage-of="${id}"]`) || performance.now() > limit) resolve();
      else setTimeout(look, 12);
    };
    look();
  });

export function useGrow(id: string) {
  const router = useRouter();
  const href = `/components/${id}/`;
  return {
    onPointerEnter: () => router.prefetch(href),
    onClick(event: MouseEvent<HTMLElement>) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      const from = event.currentTarget.closest('[data-grows]')?.querySelector<HTMLElement>('[data-grown]');
      if (!from || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      event.preventDefault();
      from.style.viewTransitionName = 'stage';
      document.documentElement.dataset.growing = '';
      const change = document.startViewTransition(() => {
        from.style.viewTransitionName = '';
        router.push(href);
        return arrived(id);
      });
      void change.finished.finally(() => delete document.documentElement.dataset.growing);
    },
  };
}
