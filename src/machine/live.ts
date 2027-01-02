import { useSyncExternalStore } from 'react';

export type State = {
  on: boolean;
  volume: number;
  progress: number;
  tab: number;
  dial: number;
  count: number;
  checked: boolean;
  rating: number;
  toasts: { id: string; text: string }[];
};
export type Live = ReturnType<typeof createLive>;

export const STEPS = 12;

export function createLive() {
  const state: State = { on: true, volume: 62, progress: 0, tab: 3, dial: 236, count: 0, checked: false, rating: 0, toasts: [] };
  const first = { ...state };
  const ears = new Map<keyof State, Set<() => void>>();

  return {
    get: <Key extends keyof State>(key: Key) => state[key],
    set<Key extends keyof State>(key: Key, value: State[Key]) {
      if (state[key] === value) return;
      state[key] = value;
      for (const ear of ears.get(key) ?? []) ear();
    },
    start: <Key extends keyof State>(key: Key) => first[key],
    listen(key: keyof State, ear: () => void) {
      const set = ears.get(key) ?? new Set();
      ears.set(key, set.add(ear));
      return () => void set.delete(ear);
    },
  };
}

export function useLive<Key extends keyof State>(live: Live, key: Key): State[Key] {
  return useSyncExternalStore(
    (ear) => live.listen(key, ear),
    () => live.get(key),
    () => live.start(key),
  );
}
