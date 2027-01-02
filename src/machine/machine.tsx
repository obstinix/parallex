'use client';

import { useRouter } from 'next/navigation';
import { type CSSProperties, type KeyboardEvent, type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { codeOf } from '@/library/code.ts';
import { copyText } from '@/ui/copy-button.tsx';
import { densityOf } from '@/ui/density.ts';
import { useGround } from '@/ui/ground.ts';
import { latheFor } from './lathe.ts';
import { layoutFor, type PartId } from './layout.ts';
import { createLive } from './live.ts';
import styles from './machine.module.css';
import { boxes, shown } from './parts.tsx';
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
const SOON = 500;

export function Machine({ run, sound, phone, size, open, onMoved, onReady }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const share = phone ? Math.round((size.width / size.height) * 40) / 40 : 2;
  const layout = useMemo(() => layoutFor(share, 1), [share]);
  const live = useMemo(() => createLive(layout.tape), [layout]);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [said, setSaid] = useState('');
  const [hung, setHung] = useState(0);
  const router = useRouter();
  const ground = useGround();
  const k = Math.min(size.width / layout.width, size.height / layout.height);

  useEffect(() => {
    const made = createRun(root.current!, layout, {
      live,
      sound,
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
    made.fit(size.width, size.height, densityOf(size.width, size.height));
    onReady();
    return () => {
      made.stop();
      run.current = null;
    };
  }, [layout, live, sound, run]);

  useEffect(() => {
    run.current?.fit(size.width, size.height, densityOf(size.width, size.height));
  }, [size.width, size.height, run]);

  useEffect(() => run.current?.dress(), [ground, run]);

  useEffect(() => {
    if (hung >= layout.parts.length) return;
    if (open) return setHung(layout.parts.length);
    let idle = 0;
    const next = () => {
      const lathe = latheFor([]);
      if (!lathe || lathe.ready()) idle = requestIdleCallback(() => setHung((now) => now + 1), { timeout: SOON });
      else timer = setTimeout(next, 60);
    };
    let timer = setTimeout(next, hung ? 0 : SOON);
    return () => {
      clearTimeout(timer);
      cancelIdleCallback(idle);
    };
  }, [hung, open, layout]);

  useEffect(() => {
    for (const real of root.current!.querySelectorAll<HTMLElement>('[data-real] :is(button, [tabindex="0"])')) real.tabIndex = -1;
  }, [hung]);

  const order = [...layout.parts].sort((a, b) => a.y - b.y || a.x - b.x);

  const keys = (event: KeyboardEvent<HTMLButtonElement>, id: PartId) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'o') router.push(`/components/${id}/`);
    if (event.key === 'c') void codeOf(id).then(copyText).then((done) => setSaid(done ? `${shown[id].name} copied.` : 'It could not be copied.'));
  };

  return (
    <div ref={root} className={styles.machine} inert={!open} data-machine data-daylight data-phone={phone || undefined}>
      <div className={styles.holes} />
      <div className={styles.light}>
        <div className={styles.lamp} data-lamp />
      </div>
      <h2 className={styles.title}>
        Every part is a component. <span>Pick one up and move it.</span>
      </h2>
      <canvas className={styles.layer} data-under aria-hidden="true" />
      {order.map((part, index) => {
        const { name, show: Show } = shown[part.id];
        const [across, originX, originY] = part.id === 'pocket' ? [0, 0, 0] : boxes[part.id];
        return (
          <div
            key={part.id}
            className={styles.part}
            data-part-id={part.id}
            style={{ width: part.wide * k, height: part.tall * k } as CSSProperties}
          >
            <button
              type="button"
              className={styles.handle}
              aria-label={name}
              aria-describedby="machine-keys"
              aria-keyshortcuts="O C"
              onKeyDown={(event) => keys(event, part.id)}
            />
            <div
              className={styles.inner}
              data-real
              aria-hidden="true"
              style={across ? { left: (part.wide / 2 + part.atX - originX * part.size) * k, top: (part.tall / 2 + part.atY - originY * part.size) * k, width: across * part.size * k } : { inset: 0 }}
            >
              {index < hung ? <Show live={live} wide={part.wide * k} /> : null}
            </div>
          </div>
        );
      })}
      <canvas className={styles.layer} data-over aria-hidden="true" />
      {spot ? <Tag spot={spot} name={shown[spot.id].name} id={spot.id} room={size} onSay={setSaid} /> : null}
      <p id="machine-keys" className="visually-hidden">
        Arrow keys move it by one hole. Enter uses it. O opens its page, C copies its code.
      </p>
      <p className="visually-hidden" role="status">{said}</p>
    </div>
  );
}
