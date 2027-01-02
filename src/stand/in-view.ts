import { useSyncExternalStore } from 'react';

type InView = { id: string; values: Record<string, string> };

let now: InView = { id: 'polarity-switch', values: {} };
const first = now;
const ears = new Set<() => void>();

export function setInView(next: InView) {
  now = next;
  for (const ear of ears) ear();
}

const listen = (ear: () => void) => {
  ears.add(ear);
  return () => ears.delete(ear);
};

export const useInView = () => useSyncExternalStore(listen, () => now, () => first);
