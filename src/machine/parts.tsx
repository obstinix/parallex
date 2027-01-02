'use client';

import type { ComponentType, CSSProperties, RefObject } from 'react';
import { Bell, type BellHandle } from '@library/buttons-and-switches/bell/react.tsx';
import { Checkbox } from '@library/buttons-and-switches/checkbox/react.tsx';
import { HeatEdge } from '@library/buttons-and-switches/heat-edge/react.tsx';
import { PolaritySwitch } from '@library/buttons-and-switches/polarity-switch/react.tsx';
import { Pocket } from '@library/cloth/pocket/react.tsx';
import { Dial } from '@library/forms-and-numbers/dial/react.tsx';
import { Rating } from '@library/forms-and-numbers/rating/react.tsx';
import { RollingNumber } from '@library/forms-and-numbers/rolling-number/react.tsx';
import { Volume } from '@library/forms-and-numbers/volume/react.tsx';
import { Demo as Canteen } from '@library/layout-and-lists/travelling-tabs/demo.tsx';
import { HonestProgress } from '@library/loading-and-3d/honest-progress/react.tsx';
import { ToastStack } from '@library/overlays/toast-stack/react.tsx';
import type { PartId } from './layout.ts';
import { type Live, STEPS, useLive } from './live.ts';
import styles from './parts.module.css';
import pieces from './pieces/pieces.module.css';

type Props = { live: Live; k: number; phone: boolean; wide: number; tall: number; bell: RefObject<BellHandle | null> };
type Entry = { name: string; id?: string; show: ComponentType<Props>; says: (live: Live) => string };

const winds = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];
export const meals = ['Breakfast', 'Lunch', 'Supper', 'After ten'];

const Switch = ({ live, k, phone }: Props) => {
  const on = useLive(live, 'on');
  return <PolaritySwitch checked={on} label="Release marbles" size={(phone ? 56 : 84) * k} reach={0} />;
};

const Loudness = ({ live, wide, tall }: Props) => {
  const value = useLive(live, 'volume');
  return (
    <div className={styles.volume} data-covered={value > 84 || undefined}>
      <Volume lying label="Volume" value={value} width={wide} height={tall} />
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

const Ringer = ({ bell }: Props) => (
  <div className={styles.bell}>
    <Bell ref={bell} label="Bell" cord={26} weight={26} />
  </div>
);

const Bag = ({ wide }: Props) => (
  <div className={styles.pocket} style={{ '--unit': `${wide / 176}px` } as CSSProperties}>
    <Pocket label="Marbles" cards={[]} />
  </div>
);

const Check = ({ live, k }: Props) => {
  const checked = useLive(live, 'checked');
  return (
    <div className={styles.check}>
      <Checkbox checked={checked} size={40 * k}>{checked ? 'Made it' : 'Not yet'}</Checkbox>
    </div>
  );
};

const Stars = ({ live, k, phone }: Props) => {
  const value = useLive(live, 'rating');
  const size = (phone ? 42 : 60) * k;
  const climb = (phone ? 8 : 12) * k;
  return (
    <div className={styles.rating} style={{ '--climb': `${climb}px` } as CSSProperties}>
      <Rating label="Rating" value={value} size={size} gap={(phone ? 33 : 44) * k - size} climb={climb} />
    </div>
  );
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
  bell: { name: 'Bell', id: 'bell', show: Ringer, says: () => '' },
  tabs: { name: 'Travelling tabs', id: 'travelling-tabs', show: Meals, says: (live) => meals[live.get('tab')]! },
  dial: { name: 'Dial', id: 'dial', show: Compass, says: (live) => `${Math.round(live.get('dial')) % 360} degrees` },
  progress: { name: 'Honest progress', id: 'honest-progress', show: Journey, says: (live) => `${live.get('progress')} of ${STEPS}` },
  send: { name: 'Heat edge', id: 'heat-edge', show: Send, says: () => 'sends a marble' },
  pocket: { name: 'Pocket', id: 'pocket', show: Bag, says: () => '' },
  count: { name: 'Rolling number', id: 'rolling-number', show: Count, says: (live) => `${live.get('count')} marbles caught` },
  check: { name: 'Checkbox', id: 'checkbox', show: Check, says: (live) => (live.get('checked') ? 'made it' : 'not yet') },
  rating: { name: 'Rating', id: 'rating', show: Stars, says: (live) => `${live.get('rating')} of 5 stars` },
  toast: { name: 'Toast stack', id: 'toast-stack', show: Toaster, says: () => '' },
};
