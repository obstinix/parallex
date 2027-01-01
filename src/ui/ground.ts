'use client';

import { useSyncExternalStore } from 'react';
import { GROUND_KEY } from './ground-script.ts';

export type Ground = 'day' | 'night';

const read = (): Ground => (document.documentElement.dataset.ground === 'night' ? 'night' : 'day');

function subscribe(change: () => void) {
  const watcher = new MutationObserver(change);
  watcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-ground'] });
  const system = matchMedia('(prefers-color-scheme: dark)');
  const follow = () => {
    if (!stored()) document.documentElement.dataset.ground = system.matches ? 'night' : 'day';
  };
  system.addEventListener('change', follow);
  return () => {
    watcher.disconnect();
    system.removeEventListener('change', follow);
  };
}

function stored() {
  try {
    return localStorage.getItem(GROUND_KEY);
  } catch {
    return null;
  }
}

export const useGround = () => useSyncExternalStore(subscribe, read, () => 'day' as Ground);

export function setGround(ground: Ground) {
  document.documentElement.dataset.ground = ground;
  try {
    localStorage.setItem(GROUND_KEY, ground);
  } catch {
    return;
  }
}
