'use client';

import type { ComponentType, CSSProperties } from 'react';
import { HeatEdge } from '@library/buttons-and-switches/heat-edge/react.tsx';
import { PolaritySwitch } from '@library/buttons-and-switches/polarity-switch/react.tsx';
import { Dial } from '@library/forms-and-numbers/dial/react.tsx';
import { RollingNumber } from '@library/forms-and-numbers/rolling-number/react.tsx';
import { Volume } from '@library/forms-and-numbers/volume/react.tsx';
import { Demo as Canteen } from '@library/layout-and-lists/travelling-tabs/demo.tsx';
import { HonestProgress } from '@library/loading-and-3d/honest-progress/react.tsx';
import { ToastStack } from '@library/overlays/toast-stack/react.tsx';
import type { PartId } from './layout.ts';
import { type Live, STEPS, useLive } from './live.ts';
import styles from './parts.module.css';
import { Bell } from './pieces/bell.tsx';
import { Checkbox } from './pieces/checkbox.tsx';
import pieces from './pieces/pieces.module.css';
import { Pocket } from './pieces/pocket.tsx';
import { Rating } from './pieces/rating.tsx';

type Props = { live: Live; k: number; phone: boolean };
type Entry = { name: string; id?: string; show: ComponentType<Props>; says: (live: Live) => string };

const winds = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];
export const meals = ['Breakfast', 'Lunch', 'Supper', 'After ten'];

const Switch = ({ live, k, phone }: Props) => {
  const on = useLive(live, 'on');
  return <PolaritySwitch checked={on} label="Release marbles" size={(phone ? 56 : 84) * k} reach={0} />;
};

const Loudness = ({ live, k, phone }: Props) => {
  const value = useLive(live, 'volume');
  return (
    <div className={styles.volume} data-covered={value > 84 || undefined}>
      <Volume lying label="Volume" value={value} width={(phone ? 244 : 480) * k} height={(phone ? 30 : 46) * k} />
    </div>
  );
};

const Compass = ({ live, k, phone }: Props) => {
  const value = useLive(live, 'dial');
  return (
    <Dial label="Bearing" endless min={0} max={360} value={value} size={(phone ? 84 : 132) * k} format={(degrees) => `${degrees}°`}>
      {(degrees) => (
        <span className={styles.bearing}>
          <b>{degrees % 360}°</b>
          {phone ? null : <span>{winds[Math.round(degrees / 45) % 8]}</span>}
        </span>
      )}
    </Dial>
  );
};

const Journey = ({ live, k, phone }: Props) => {
  const done = useLive(live, 'progress');
  return (
    <div className={styles.journey} style={{ zoom: k * (phone ? 0.56 : 0.84) } as CSSProperties}>
      <HonestProgress label="A marble on its way" done={done} of={STEPS} />
    </div>
  );
};

const Send = () => (
  <HeatEdge className={styles.send} tabIndex={-1} line={3} cooling={0.9}>
    Send
  </HeatEdge>
);

const Count = ({ live }: Props) => {
  const value = useLive(live, 'count');
  return (
    <div className={styles.count}>
      <RollingNumber value={value} label="marbles" digits={3} decimals={0} />
    </div>
  );
};

const Check = ({ live }: Props) => {
  const checked = useLive(live, 'checked');
  return (
    <div className={styles.check}>
      <Checkbox checked={checked}>{checked ? 'Made it' : 'Not yet'}</Checkbox>
    </div>
  );
};

const Stars = ({ live, k, phone }: Props) => {
  const value = useLive(live, 'rating');
  return <Rating value={value} pace={(phone ? 33 : 44) * k} drop={(phone ? 8 : 12) * k} size={(phone ? 42 : 60) * k} />;
};

const Toaster = ({ live, k }: Props) => {
  const toasts = useLive(live, 'toasts');
  return (
    <div className={pieces.toaster}>
      <div className={pieces.slot} style={{ zoom: k * 0.82 } as CSSProperties}>
        <ToastStack toasts={toasts} time={3.4} most={2} onGone={(id) => live.set('toasts', live.get('toasts').filter((toast) => toast.id !== id))} />
      </div>
      <div className={pieces.body} />
    </div>
  );
};

const Meals = ({ k }: Props) => (
  <div className={styles.meals} style={{ zoom: k * 0.672 } as CSSProperties}>
    <Canteen {...{ start: 3 }} />
  </div>
);

export const shown: Record<PartId, Entry> = {
  switch: { name: 'Polarity switch', id: 'polarity-switch', show: Switch, says: (live) => (live.get('on') ? 'on' : 'off') },
  volume: { name: 'Volume', id: 'volume', show: Loudness, says: (live) => String(Math.round(live.get('volume'))) },
  bell: { name: 'Bell', show: Bell, says: () => '' },
  tabs: { name: 'Travelling tabs', id: 'travelling-tabs', show: Meals, says: (live) => meals[live.get('tab')]! },
  dial: { name: 'Dial', id: 'dial', show: Compass, says: (live) => `${Math.round(live.get('dial')) % 360} degrees` },
  progress: { name: 'Honest progress', id: 'honest-progress', show: Journey, says: (live) => `${live.get('progress')} of ${STEPS}` },
  send: { name: 'Heat edge', id: 'heat-edge', show: Send, says: () => 'sends a marble' },
  pocket: { name: 'Pocket', show: Pocket, says: () => '' },
  count: { name: 'Rolling number', id: 'rolling-number', show: Count, says: (live) => `${live.get('count')} marbles caught` },
  check: { name: 'Checkbox', show: Check, says: (live) => (live.get('checked') ? 'made it' : 'not yet') },
  rating: { name: 'Rating', show: Stars, says: (live) => `${live.get('rating')} of 5 stars` },
  toast: { name: 'Toast stack', id: 'toast-stack', show: Toaster, says: () => '' },
};
