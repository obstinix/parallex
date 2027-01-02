import { useSyncExternalStore } from 'react';
import type { JackInTheBoxHandle } from '@library/overlays/jack-in-the-box/react.tsx';
import type { LetterScaleHandle } from '@library/forms-and-numbers/letter-scale/react.tsx';
import type { MusicBoxHandle } from '@library/loading-and-3d/music-box/react.tsx';
import type { PullCordHandle } from '@library/buttons-and-switches/pull-cord/react.tsx';
import type { ReceiptPrinterHandle } from '@library/layout-and-lists/receipt-printer/react.tsx';
import type { TapeMeasureHandle } from '@library/forms-and-numbers/tape-measure/react.tsx';
import type { UmbrellaHandle } from '@library/overlays/umbrella/react.tsx';
import type { WaxSealHandle } from '@library/buttons-and-switches/wax-seal/react.tsx';

export type Hands = {
  umbrella: UmbrellaHandle | null;
  'tape-measure': TapeMeasureHandle | null;
  'music-box': MusicBoxHandle | null;
  'pull-cord': PullCordHandle | null;
  'letter-scale': LetterScaleHandle | null;
  'wax-seal': WaxSealHandle | null;
  'jack-in-the-box': JackInTheBoxHandle | null;
  'receipt-printer': ReceiptPrinterHandle | null;
};
export type State = { sound: boolean; open: boolean; tape: number; grams: number; jack: boolean; count: number };
export type Live = ReturnType<typeof createLive>;

export function createLive(tape: number) {
  const state: State = { sound: false, open: true, tape, grams: 0, jack: false, count: 0 };
  const first = { ...state };
  const ears = new Map<keyof State, Set<() => void>>();
  const hands: Hands = { umbrella: null, 'tape-measure': null, 'music-box': null, 'pull-cord': null, 'letter-scale': null, 'wax-seal': null, 'jack-in-the-box': null, 'receipt-printer': null };

  return {
    hands,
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
