'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';

export function ToastStack({
  toasts,
  onGone,
  label = 'Messages',
  time = 6,
  most = 3,
  peek = 15,
  stiffness = 210,
  damping = 19,
}: ToastStackProps) {
  const root = useRef<HTMLOListElement>(null);
  const live = useRef({ time, most, peek, stiffness, damping });
  const told = useRef(onGone);
  const rack = useRef<ReturnType<typeof createRack>>(null);

  useEffect(() => {
    live.current = { time, most, peek, stiffness, damping };
    told.current = onGone;
  });

  useEffect(() => {
    const made = createRack(root.current!, () => live.current, (id) => told.current(id));
    rack.current = made;
    return () => made.stop();
  }, []);

  useLayoutEffect(() => rack.current?.sync(), [toasts]);

  return (
    <ol ref={root} className="toasts" aria-label={label} aria-live="polite" aria-relevant="additions">
      <style href="toast-stack" precedence="component">{css}</style>
      {toasts.map(({ id, text }) => (
        <li key={id} className="toast" data-id={id}>
          <span>{text}</span>
          <button type="button" aria-label={`Dismiss: ${text}`}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
            </svg>
          </button>
        </li>
      ))}
    </ol>
  );
}

export type ToastStackProps = {
  toasts: { id: string; text: string }[];
  onGone: (id: string) => void;
  label?: string;
  time?: number;
  most?: number;
  peek?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { time: number; most: number; peek: number; stiffness: number; damping: number };
type Slice = { id: string; element: HTMLElement; x: number; vx: number; y: number; vy: number; size: number; vs: number; left: number; going: number };

function createRack(root: HTMLElement, read: () => Settings, gone: (id: string) => void) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let slices: Slice[] = [];
  let open = false;
  let held: { pointer: number; slice: Slice; x: number; at: number; moving: boolean } | null = null;
  let frame = 0;
  let last = 0;

  const staying = () => slices.filter((slice) => !slice.going);

  function aims() {
    const { most, peek } = read();
    let high = 0;
    const order = [...staying()].reverse();
    return new Map(
      order.map((slice, index) => {
        const aim = open ? { y: -high, size: 1 } : { y: -Math.min(index, most - 1) * peek, size: 1 - Math.min(index, most) * 0.055 };
        high += slice.element.offsetHeight + 10;
        return [slice, { ...aim, seen: open || index < most }] as const;
      }),
    );
  }

  function show(places: ReturnType<typeof aims>) {
    slices.forEach((slice, index) => {
      const { element, x, y, size, going } = slice;
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${size.toFixed(4)})`;
      element.style.zIndex = String(index + 1);
      element.toggleAttribute('data-under', !open && !going && slice !== staying().at(-1));
      const seen = going || places.get(slice)?.seen;
      element.style.opacity = seen ? '' : '0';
      element.inert = !seen || Boolean(going);
    });
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;
    const { stiffness, damping } = read();
    const places = aims();
    const watched = open || Boolean(held) || root.contains(document.activeElement);
    let busy = false;
    for (const slice of [...slices]) {
      const mine = held?.moving && held.slice === slice;
      if (slice.going) {
        slice.vx += slice.going * 5200 * seconds;
        slice.x += slice.vx * seconds;
        busy = true;
        if (Math.abs(slice.x) > slice.element.offsetWidth * 1.15) {
          slices = slices.filter((each) => each !== slice);
          gone(slice.id);
        }
        continue;
      }
      const aim = places.get(slice)!;
      slice.vy += ((aim.y - slice.y) * stiffness - slice.vy * damping) * seconds;
      slice.y += slice.vy * seconds;
      slice.vs += ((aim.size - slice.size) * stiffness - slice.vs * damping * 1.2) * seconds;
      slice.size += slice.vs * seconds;
      if (!mine) {
        slice.vx += (-slice.x * stiffness - slice.vx * damping * 1.3) * seconds;
        slice.x += slice.vx * seconds;
      }
      const still = !mine && Math.abs(aim.y - slice.y) < 0.2 && Math.abs(slice.vy) < 3 && Math.abs(slice.x) < 0.2 && Math.abs(slice.vx) < 3 && Math.abs(aim.size - slice.size) < 0.001;
      if (still || (calm.matches && !mine)) Object.assign(slice, { x: 0, vx: 0, y: aim.y, vy: 0, size: aim.size, vs: 0 });
      if (!still) busy = true;
      if (!watched) slice.left -= seconds;
      if (slice.left <= 0) dismiss(slice, 1);
    }
    show(places);
    frame = 0;
    if (busy) frame = requestAnimationFrame(tick);
    else sleep(watched);
  }

  let nap: ReturnType<typeof setTimeout>;
  let rested = 0;
  function sleep(watched: boolean) {
    clearTimeout(nap);
    if (watched || !staying().length) return;
    rested = performance.now();
    nap = setTimeout(wake, Math.max(0, Math.min(...staying().map((slice) => slice.left))) * 1000 + 20);
  }

  function wake() {
    clearTimeout(nap);
    if (frame) return;
    if (rested) for (const slice of staying()) slice.left -= (performance.now() - rested) / 1000;
    rested = 0;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function dismiss(slice: Slice, side: number) {
    if (slice.going) return;
    const inside = slice.element.contains(document.activeElement);
    slice.going = side;
    if (inside) staying().at(-1)?.element.querySelector('button')!.focus({ preventScroll: true });
    if (calm.matches) {
      slices = slices.filter((each) => each !== slice);
      gone(slice.id);
    }
    wake();
  }

  function spread(next: boolean) {
    if (next === open) return;
    open = next;
    root.toggleAttribute('data-open', open);
    wake();
  }

  function grab(event: PointerEvent) {
    const element = (event.target as HTMLElement).closest<HTMLElement>('.toast');
    const slice = slices.find((each) => each.element === element);
    if (held || !slice || slice.going || event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
    held = { pointer: event.pointerId, slice, x: event.clientX - slice.x, at: event.timeStamp, moving: false };
  }

  function drag(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const next = event.clientX - held.x;
    if (!held.moving) {
      if (Math.abs(next) < 5) return;
      root.setPointerCapture(event.pointerId);
      held.moving = true;
    }
    const seconds = Math.max(0.001, (event.timeStamp - held.at) / 1000);
    held.slice.vx += ((next - held.slice.x) / seconds - held.slice.vx) * 0.4;
    held.slice.x = next;
    held.at = event.timeStamp;
    wake();
  }

  function letGo(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return;
    const { slice, moving } = held;
    held = null;
    if (!moving) return;
    if (Math.abs(slice.x + slice.vx * 0.18) > slice.element.offsetWidth * 0.42) dismiss(slice, Math.sign(slice.x + slice.vx * 0.18));
    wake();
  }

  root.addEventListener('pointerenter', (event) => event.pointerType === 'mouse' && spread(true), { signal: quit.signal });
  root.addEventListener('pointerleave', () => spread(root.contains(document.activeElement) && Boolean(root.querySelector(':focus-visible'))), { signal: quit.signal });
  root.addEventListener('focusin', () => root.querySelector(':focus-visible') && spread(true), { signal: quit.signal });
  root.addEventListener('focusout', (event) => !root.contains(event.relatedTarget as Node) && spread(false), { signal: quit.signal });
  root.addEventListener('pointerdown', grab, { signal: quit.signal });
  root.addEventListener('pointermove', drag, { signal: quit.signal });
  root.addEventListener('pointerup', letGo, { signal: quit.signal });
  root.addEventListener('pointercancel', letGo, { signal: quit.signal });
  root.addEventListener('click', (event) => {
    const element = (event.target as HTMLElement).closest('button')?.closest('.toast');
    const slice = slices.find((each) => each.element === element);
    if (slice) dismiss(slice, 1);
  }, { signal: quit.signal });

  function sync() {
    for (const element of root.querySelectorAll<HTMLElement>('.toast')) {
      if (slices.some((slice) => slice.element === element)) continue;
      slices.push({ id: element.dataset.id!, element, x: 0, vx: 0, y: calm.matches ? 0 : element.offsetHeight + 46, vy: calm.matches ? 0 : -1150, size: 1, vs: 0, left: read().time, going: 0 });
    }
    slices = slices.filter(({ element }) => element.isConnected);
    show(aims());
    wake();
  }

  sync();

  return {
    sync,
    stop() {
      cancelAnimationFrame(frame);
      clearTimeout(nap);
      quit.abort();
    },
  };
}

const css = `
.toasts {
  position: relative;
  display: grid;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  touch-action: pan-y;
}
.toasts[data-open]::before {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 300px;
  content: '';
}
.toast {
  position: relative;
  display: flex;
  grid-area: 1 / 1;
  align-items: center;
  align-self: end;
  justify-content: space-between;
  gap: 14px;
  box-sizing: border-box;
  min-height: 62px;
  padding: 10px 10px 10px 22px;
  border: 5px solid #a8692a;
  border-radius: 26px 26px 9px 9px;
  background: #ecca8f;
  color: #14171c;
  cursor: grab;
  transform-origin: 50% 0;
  user-select: none;
}
.toast button {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  background: none;
  color: inherit;
  cursor: pointer;
}
.toast[data-under] > * {
  visibility: hidden;
}
.toast button:focus-visible {
  outline: 2px solid #14171c;
  outline-offset: -4px;
}
.toast svg {
  width: 16px;
  height: 16px;
}
.toast path {
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linecap: round;
}
`;
