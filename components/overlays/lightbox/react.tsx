'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function Lightbox({
  label,
  pictures,
  dark = 0.9,
  apart = 0.16,
  stiffness = 190,
  damping = 23,
}: LightboxProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ dark, apart, stiffness, damping });
  const beam = useRef<ReturnType<typeof createBeam>>(null);
  const [at, setAt] = useState<number | null>(null);

  useEffect(() => {
    live.current = { dark, apart, stiffness, damping };
  });

  useEffect(() => {
    const made = createBeam(root.current!, () => live.current, pictures.length, setAt);
    beam.current = made;
    return () => made.stop();
  }, [pictures.length]);

  useLayoutEffect(() => beam.current?.sync(at), [at]);

  return (
    <div ref={root} className="box">
      <style href="lightbox" precedence="component">{css}</style>
      <ul className="box-table" aria-label={label}>
        {pictures.map(({ name, picture }, index) => (
          <li key={name}>
            <button type="button" aria-label={`Hold it to the light: ${name}`} data-at={index}>{picture}</button>
          </li>
        ))}
      </ul>
      <dialog className="box-dialog" aria-label={label}>
        {at !== null && (
          <>
            <div className="box-film">
              {pictures.map(({ name, picture }, index) => (
                <div key={name} className="box-picture" data-at={index} aria-hidden={index !== at}>{picture}</div>
              ))}
            </div>
            <p className="box-name" aria-live="polite">
              {pictures[at]!.name} <span>{at + 1} of {pictures.length}</span>
            </p>
            <div className="box-keys">
              <button type="button" aria-label="Previous" aria-disabled={at === 0} data-step="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" /></svg></button>
              <button type="button" aria-label="Close" data-close=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg></button>
              <button type="button" aria-label="Next" aria-disabled={at === pictures.length - 1} data-step="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8" /></svg></button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}

export type LightboxProps = {
  label: string;
  pictures: { name: string; picture: ReactNode }[];
  dark?: number;
  apart?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { dark: number; apart: number; stiffness: number; damping: number };

function createBeam(root: HTMLElement, read: () => Settings, count: number, told: (at: number | null) => void) {
  const dialog = root.querySelector('dialog')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const spring = () => ({ at: 0, speed: 0, goal: 0 });
  const [fly, along, x, y] = [spring(), spring(), spring(), spring()];
  let at: number | null = null;
  let closing = false;
  let held: { pointer: number; x: number; y: number; at: number; way: 'x' | 'y' | null } | null = null;
  let frame = 0;
  let last = 0;

  const thumbOf = (index: number) => root.querySelector<HTMLElement>(`.box-table [data-at="${index}"]`)!;
  const pictures = () => [...dialog.querySelectorAll<HTMLElement>('.box-picture')];

  function show() {
    const { dark, apart } = read();
    const wide = dialog.clientWidth;
    dialog.style.setProperty('--dark', (Math.max(0, Math.min(1, fly.at)) * dark).toFixed(3));
    dialog.style.setProperty('--near', Math.max(0, Math.min(1, fly.at * 2 - 1)).toFixed(3));
    pictures().forEach((picture, index) => {
      const away = index - along.at;
      picture.style.visibility = Math.abs(away) < 1.1 && (index === at || fly.at > 0.96) ? 'visible' : 'hidden';
      const mine = index === at;
      let [dx, dy, size] = [away * wide * (1 + apart) + (mine ? x.at : 0), mine ? y.at : 0, 1];
      if (mine && fly.at < 0.9995) {
        picture.style.transform = 'none';
        const box = picture.getBoundingClientRect();
        const home = thumbOf(index).getBoundingClientRect();
        const left = 1 - fly.at;
        dx += (home.left + home.width / 2 - box.left - box.width / 2) * left;
        dy += (home.top + home.height / 2 - box.top - box.height / 2) * left;
        size = 1 + (home.width / box.width - 1) * left;
      }
      picture.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${Math.max(0.02, size).toFixed(4)})`;
    });
    for (const thumb of root.querySelectorAll<HTMLElement>('.box-table button')) thumb.style.visibility = Number(thumb.dataset.at) === at ? 'hidden' : '';
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    for (const [each, close] of [[fly, 0.0008], [along, 0.0008], [x, 0.3], [y, 0.3]] as const) {
      if (held?.way && each !== fly && each !== along) continue;
      if (held?.way === 'x' && each === along) continue;
      each.speed += ((each.goal - each.at) * stiffness - each.speed * damping) * seconds;
      each.at += each.speed * seconds;
      if (calm.matches || (Math.abs(each.goal - each.at) < close && Math.abs(each.speed) < close * 24)) Object.assign(each, { at: each.goal, speed: 0 });
      else busy = true;
    }
    if (closing && (fly.at < 0.004 || calm.matches)) return done();
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function done() {
    const thumb = thumbOf(at!);
    frame = 0;
    closing = false;
    at = null;
    thumb.style.visibility = '';
    dialog.close();
    thumb.focus({ preventScroll: true });
    told(null);
  }

  function close() {
    if (at === null || closing) return;
    closing = true;
    fly.goal = 0;
    x.goal = y.goal = 0;
    thumbOf(at).scrollIntoView({ block: 'nearest' });
    wake();
  }

  function step(by: number) {
    if (at === null || closing) return;
    const next = Math.min(count - 1, Math.max(0, at + by));
    if (next === at) {
      along.speed += by * 1.4;
      return wake();
    }
    told(next);
  }

  function grab(event: PointerEvent) {
    if (held || event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
    held = { pointer: event.pointerId, x: event.clientX, y: event.clientY, at: event.timeStamp, way: null };
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const [dx, dy] = [event.clientX - held.x, event.clientY - held.y];
    if (!held.way) {
      if (Math.hypot(dx, dy) < 7) return;
      held.way = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      dialog.setPointerCapture(event.pointerId);
    }
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    held.at = event.timeStamp;
    if (held.way === 'x') {
      const raw = at! - dx / (dialog.clientWidth * (1 + read().apart));
      const next = raw < 0 ? raw * 0.3 : raw > count - 1 ? count - 1 + (raw - count + 1) * 0.3 : raw;
      along.speed += ((next - along.at) / seconds - along.speed) * 0.4;
      along.at = next;
    } else {
      y.speed += ((dy - y.at) / seconds - y.speed) * 0.4;
      [x.at, y.at] = [dx, dy];
      fly.at = fly.goal = 1 - Math.min(0.55, Math.abs(dy) / dialog.clientHeight);
      fly.speed = 0;
    }
    wake();
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { way } = held;
    held = null;
    if (!way) {
      if (!(event.target as HTMLElement).closest('.box-picture, button')) close();
      return;
    }
    if (way === 'x') {
      const next = Math.min(count - 1, Math.max(0, Math.round(along.at + along.speed * 0.16)));
      if (next !== at) told(Math.min(at! + 1, Math.max(at! - 1, next)));
    } else if (Math.abs(y.at + y.speed * 0.12) > dialog.clientHeight * 0.2) close();
    else fly.goal = 1;
    wake();
  }

  root.querySelector('.box-table')!.addEventListener('click', (event) => {
    const thumb = (event.target as HTMLElement).closest<HTMLElement>('button');
    if (thumb) told(Number(thumb.dataset.at));
  }, { signal: quit.signal });
  dialog.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('button');
    if (button?.dataset.step) step(Number(button.dataset.step));
    else if (button) close();
  }, { signal: quit.signal });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  }, { signal: quit.signal });
  dialog.addEventListener('keydown', (event) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, Home: -count, End: count }[event.key];
    if (!by) return;
    event.preventDefault();
    step(by);
  }, { signal: quit.signal });
  dialog.addEventListener('pointerdown', grab, { signal: quit.signal });
  dialog.addEventListener('pointermove', drag, { signal: quit.signal });
  dialog.addEventListener('pointerup', letGo, { signal: quit.signal });
  dialog.addEventListener('pointercancel', letGo, { signal: quit.signal });

  return {
    sync(next: number | null) {
      if (next === null || next === at) return;
      const fresh = at === null;
      at = next;
      if (fresh) {
        Object.assign(fly, { at: 0, speed: 0, goal: 1 });
        Object.assign(along, { at, speed: 0 });
        Object.assign(x, { at: 0, speed: 0, goal: 0 });
        Object.assign(y, { at: 0, speed: 0, goal: 0 });
        dialog.showModal();
        dialog.querySelector<HTMLElement>('[data-close]')!.focus({ preventScroll: true });
      }
      along.goal = at;
      if (calm.matches) for (const each of [fly, along]) each.at = each.goal;
      show();
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
      if (dialog.open) dialog.close();
    },
  };
}

const css = `
.box-table {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(150px, 29vw), 1fr));
  gap: clamp(12px, 2.4vw, 22px);
  margin: 0;
  padding: 0;
  list-style: none;
}
.box-table button {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: zoom-in;
}
.box-table button:focus-visible {
  outline: 3px solid var(--ring, #1d4e9e);
  outline-offset: 4px;
}
.box-dialog {
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  padding: 0;
  overflow: hidden;
  border: 0;
  background: rgb(8 10 13 / var(--dark, 0));
  color: #eef0f2;
  touch-action: none;
  user-select: none;
}
.box-dialog::backdrop {
  background: none;
}
.box-picture {
  position: absolute;
  top: 46%;
  left: 50%;
  width: min(84vw, 74vh);
  margin: 0;
  translate: -50% -50%;
  cursor: grab;
}
.box-name,
.box-keys {
  position: absolute;
  bottom: 24px;
  margin: 0;
  opacity: var(--near, 0);
}
.box-name {
  left: 28px;
  max-width: calc(100% - 240px);
  font-size: 20px;
  font-weight: 600;
  line-height: 1.25;
}
.box-name span {
  display: block;
  font-size: 16px;
  font-weight: 400;
}
.box-keys {
  right: 20px;
  display: flex;
  gap: 6px;
}
.box-keys button {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border: 0;
  border-radius: 50%;
  background: #eef0f2;
  color: #14171c;
  cursor: pointer;
}
.box-keys button[aria-disabled='true'] {
  background: #2b3038;
  color: #98a1ac;
}
.box-keys button:focus-visible {
  outline: 2px solid #7fa6ee;
  outline-offset: 3px;
}
.box-keys svg {
  width: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
`;
