'use client';

import { useRouter } from 'next/navigation';
import { type CSSProperties, type KeyboardEvent, type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import type { BellHandle } from '@library/buttons-and-switches/bell/react.tsx';
import { codeOf } from '@/library/code.ts';
import { copyText } from '@/ui/copy-button.tsx';
import { useGround } from '@/ui/ground.ts';
import { layoutFor, type PartId } from './layout.ts';
import { createLive } from './live.ts';
import styles from './machine.module.css';
import { shown } from './parts.tsx';
import { createRun, type Run, type Spot } from './run.ts';
import type { Sound } from './sound.ts';
import { Tag } from './tag.tsx';

type Props = {
  run: RefObject<Run | null>;
  sound: Sound;
  phone: boolean;
  size: { width: number; height: number };
  open: boolean;
  onMoved: (any: boolean) => void;
  onReady: () => void;
};

const WARM = 1500;

export function Machine({ run, sound, phone, size, open, onMoved, onReady }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const bell = useRef<BellHandle>(null);
  const share = phone ? Math.round((size.width / size.height) * 40) / 40 : 2;
  const layout = useMemo(() => layoutFor(share, 1), [share]);
  const live = useMemo(createLive, [layout]);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [said, setSaid] = useState('');
  const router = useRouter();
  const ground = useGround();
  const k = Math.min(size.width / layout.width, size.height / layout.height);

  useEffect(() => {
    const made = createRun(root.current!, layout, {
      live,
      sound,
      bell,
      point: setSpot,
      moved: onMoved,
      say(id, words, where) {
        const { name, says } = shown[id];
        const state = says(live);
        setSaid(words === 'moved' ? `${name} moved${where ? ` ${where}` : ''}.` : words === 'blocked' ? `${name} has no room that way.` : `${name}${state ? `, ${state}` : ''}.`);
      },
    });
    run.current = made;
    made.warmUp(WARM);
    made.fit(size.width, size.height, Math.min(2, devicePixelRatio || 1));
    onReady();
    return () => {
      made.stop();
      run.current = null;
    };
  }, [layout, live, sound, run]);

  useEffect(() => {
    run.current?.fit(size.width, size.height, Math.min(2, devicePixelRatio || 1));
  }, [size.width, size.height, run]);

  useEffect(() => run.current?.dress(), [ground, run]);

  const order = [...layout.parts].sort((a, b) => a.y - b.y || a.x - b.x);

  const keys = (event: KeyboardEvent<HTMLButtonElement>, id: PartId) => {
    const page = shown[id].id;
    if (!page || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'o') router.push(`/components/${page}/`);
    if (event.key === 'c') void codeOf(page).then(copyText).then((done) => setSaid(done ? `${shown[id].name} copied.` : 'It could not be copied.'));
  };

  return (
    <div ref={root} className={styles.machine} inert={!open} data-machine data-phone={phone || undefined}>
      <div className={styles.holes} />
      <div className={styles.lamp} data-lamp />
      <div className={styles.corners} />
      <h2 className={styles.title}>
        Every part is a component. <span>Pick one up and move it.</span>
      </h2>
      <canvas className={styles.layer} data-under aria-hidden="true" />
      {order.map((part) => {
        const { name, show: Show, id } = shown[part.id];
        return (
          <div
            key={part.id}
            className={styles.part}
            data-part-id={part.id}
            style={{ width: part.wide * k, height: part.tall * k } as CSSProperties}
          >
            <div className={styles.inner} inert aria-hidden="true">
              <Show live={live} k={k} phone={phone} wide={part.wide * k} tall={part.tall * k} bell={bell} />
            </div>
            <button
              type="button"
              className={styles.handle}
              aria-label={name}
              aria-describedby="machine-keys"
              aria-keyshortcuts={id ? 'O C' : undefined}
              onKeyDown={(event) => keys(event, part.id)}
            />
          </div>
        );
      })}
      <canvas className={styles.layer} data-over aria-hidden="true" />
      {spot ? <Tag spot={spot} name={shown[spot.id].name} id={shown[spot.id].id} room={size} onSay={setSaid} /> : null}
      <p id="machine-keys" className="visually-hidden">
        Arrow keys move it by one hole. Enter uses it. O opens its page, C copies its code.
      </p>
      <p className="visually-hidden" role="status">{said}</p>
    </div>
  );
}
