'use client';

import type { ComponentType, CSSProperties } from 'react';
import { Pocket } from '@library/cloth/pocket/react.tsx';
import { setGround, useGround } from '@/ui/ground.ts';
import { JackInTheBox } from '../../.generated/wall/jack-in-the-box.tsx';
import { LetterScale } from '../../.generated/wall/letter-scale.tsx';
import { MusicBox } from '../../.generated/wall/music-box.tsx';
import { PullCord } from '../../.generated/wall/pull-cord.tsx';
import { ReceiptPrinter } from '../../.generated/wall/receipt-printer.tsx';
import { TapeMeasure } from '../../.generated/wall/tape-measure.tsx';
import { Umbrella } from '../../.generated/wall/umbrella.tsx';
import { WaxSeal } from '../../.generated/wall/wax-seal.tsx';
import type { PartId } from './layout.ts';
import { type Live, useLive } from './live.ts';
import styles from './parts.module.css';
import { song } from './song.ts';

type Props = { live: Live; wide: number };
type Entry = { name: string; show: ComponentType<Props>; says: (live: Live) => string };

const FULL = 9999;
const panels = ['New', 'Open', 'Save', 'Share', 'Print', 'Find', 'Undo', 'Close'];
const nothing: readonly never[] = [];

export const boxes: Record<Exclude<PartId, 'pocket'>, readonly [wide: number, originX: number, originY: number]> = {
  umbrella: [420, 220, 150],
  'tape-measure': [470, 385, 92],
  'music-box': [420, 180, 128],
  'pull-cord': [360, 190, 160],
  'letter-scale': [340, 170, 252],
  'wax-seal': [400, 190, 200],
  'jack-in-the-box': [400, 165, 395],
  'receipt-printer': [340, 160, 312],
};

const Canopy = ({ live }: Props) => (
  <Umbrella ref={(hand) => void (live.hands.umbrella = hand)} label="Menu" items={panels} start width={FULL} sound={useLive(live, 'sound')} onOpen={(open) => live.set('open', open)} />
);

const Tape = ({ live }: Props) => (
  <TapeMeasure ref={(hand) => void (live.hands['tape-measure'] = hand)} label="Length" start={live.start('tape')} width={FULL} sound={useLive(live, 'sound')} onChange={(tape) => live.set('tape', tape)} />
);

const Music = ({ live }: Props) => (
  <MusicBox ref={(hand) => void (live.hands['music-box'] = hand)} label="Music" tune={song} width={FULL} sound={useLive(live, 'sound')} />
);

const Cord = ({ live }: Props) => (
  <PullCord ref={(hand) => void (live.hands['pull-cord'] = hand)} label="Night" on={useGround() === 'night'} width={FULL} sound={useLive(live, 'sound')} onChange={(on) => setGround(on ? 'night' : 'day')} />
);

const Scale = ({ live }: Props) => (
  <LetterScale ref={(hand) => void (live.hands['letter-scale'] = hand)} label="Weight" start={live.start('grams')} width={FULL} sound={useLive(live, 'sound')} onChange={(grams) => live.set('grams', grams)} />
);

const Seal = ({ live }: Props) => (
  <WaxSeal ref={(hand) => void (live.hands['wax-seal'] = hand)} label="Seal" width={FULL} sound={useLive(live, 'sound')} />
);

const Jack = ({ live }: Props) => (
  <JackInTheBox
    ref={(hand) => void (live.hands['jack-in-the-box'] = hand)}
    title={`${useLive(live, 'count')} landed.`}
    detail="Nobody was hurt."
    width={FULL}
    sound={useLive(live, 'sound')}
    onOpen={() => live.set('jack', true)}
    onClose={() => live.set('jack', false)}
  />
);

const Printer = ({ live }: Props) => (
  <ReceiptPrinter ref={(hand) => void (live.hands['receipt-printer'] = hand)} label="Finished marbles" plate="LANDED" lines={nothing} width={FULL} sound={useLive(live, 'sound')} />
);

const Bag = ({ wide }: Props) => (
  <div className={styles.pocket} style={{ '--unit': `${wide / 176}px` } as CSSProperties}>
    <Pocket label="Marbles" cards={[]} />
  </div>
);

export const shown: Record<PartId, Entry> = {
  umbrella: { name: 'Umbrella', show: Canopy, says: (live) => (live.get('open') ? 'open' : 'folded up') },
  'tape-measure': { name: 'Tape measure', show: Tape, says: (live) => `${live.get('tape')} centimetres` },
  'music-box': { name: 'Music box', show: Music, says: () => 'playing' },
  'pull-cord': { name: 'Pull cord', show: Cord, says: () => 'pulled' },
  'letter-scale': { name: 'Letter scale', show: Scale, says: (live) => `${live.get('grams')} grams` },
  'wax-seal': { name: 'Wax seal', show: Seal, says: () => 'sealed' },
  'jack-in-the-box': { name: 'Jack in the box', show: Jack, says: (live) => (live.get('jack') ? `${live.get('count')} landed` : 'shut') },
  'receipt-printer': { name: 'Receipt printer', show: Printer, says: () => 'torn off' },
  pocket: { name: 'Pocket', show: Bag, says: (live) => `${live.get('count')} marbles caught` },
};
