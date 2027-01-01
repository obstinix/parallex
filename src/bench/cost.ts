'use client';

import { useSyncExternalStore } from 'react';

export type Cost = { mean: number; worst: number; frames: number } | null;

let cost: Cost = null;
const ears = new Set<() => void>();

export function reportCost(next: Cost) {
  if (next?.frames === cost?.frames && next?.mean === cost?.mean) return;
  cost = next;
  for (const ear of ears) ear();
}

const listen = (ear: () => void) => {
  ears.add(ear);
  return () => ears.delete(ear);
};

export const useCost = () => useSyncExternalStore(listen, () => cost, () => null);
