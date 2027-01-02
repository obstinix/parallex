import { useSyncExternalStore } from 'react';

type Loose = { slivers: number; threads: number };

const PIXELS_A_SLIVER = 9;
const MOST = 2600;

let now: Loose = { slivers: 0, threads: 0 };
let moved = 0;
let listening = false;
let last: { x: number; y: number } | null = null;
const first = now;
const ears = new Set<() => void>();

const tell = (next: Loose) => {
  now = next;
  for (const ear of ears) ear();
};

export function listenForShaking() {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  window.addEventListener(
    'pointermove',
    ({ clientX: x, clientY: y }) => {
      if (last) moved += Math.min(120, Math.hypot(x - last.x, y - last.y));
      last = { x, y };
      const slivers = Math.min(MOST, Math.floor(moved / PIXELS_A_SLIVER));
      if (slivers - now.slivers > 20) tell({ ...now, slivers });
    },
    { passive: true },
  );
}

export function tore(threads: number) {
  if (threads > now.threads) tell({ ...now, threads });
}

const listen = (ear: () => void) => {
  ears.add(ear);
  return () => void ears.delete(ear);
};

export const useLoose = () => useSyncExternalStore(listen, () => now, () => first);
