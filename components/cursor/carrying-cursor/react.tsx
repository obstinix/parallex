'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

export function CarryingCursor({
  label,
  items,
  places,
  onPlace,
  stiffness = 340,
  damping = 27,
  swing = 0.05,
  lift = 1.08,
}: CarryingCursorProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ stiffness, damping, swing, lift });
  const told = useRef(onPlace);
  const [said, setSaid] = useState('');

  useEffect(() => {
    live.current = { stiffness, damping, swing, lift };
    told.current = onPlace;
  });

  useEffect(() => {
    const made = createCarrier(root.current!, () => live.current, (item, place, words) => {
      setSaid(words);
      if (place) told.current?.(item, place);
    });
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="carry" role="group" aria-label={label}>
      <style href="carrying-cursor" precedence="component">{css}</style>
      <div className="carry-table">
        {items.map((item) => (
          <div key={item.id} className="carry-place" data-name="the table" data-home={item.id}>
            <button type="button" className="carry-item" data-item={item.id} aria-label={item.name} aria-pressed="false">{item.picture}</button>
          </div>
        ))}
      </div>
      <div className="carry-places">
        {places.map((place) => (
          <div key={place.id} className="carry-place" data-name={place.name} data-place={place.id} data-takes={place.takes.join(' ')}>{place.picture}</div>
        ))}
      </div>
      <span className="carry-said" role="status">{said}</span>
    </div>
  );
}

export type CarryingCursorProps = {
  label: string;
  items: { id: string; name: string; picture: ReactNode }[];
  places: { id: string; name: string; takes: string[]; picture?: ReactNode }[];
  onPlace?: (item: string, place: string) => void;
  stiffness?: number;
  damping?: number;
  swing?: number;
  lift?: number;
};

type Settings = { stiffness: number; damping: number; swing: number; lift: number };
type Thing = { element: HTMLElement; place: HTMLElement; x: number; y: number; vx: number; vy: number; turn: number; vt: number; up: number };

function createCarrier(root: HTMLElement, read: () => Settings, told: (item: string, place: string, words: string) => void) {
  const places = [...root.querySelectorAll<HTMLElement>('.carry-place')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const things: Thing[] = [...root.querySelectorAll<HTMLElement>('.carry-item')].map((element) => ({ element, place: element.parentElement!, x: 0, y: 0, vx: 0, vy: 0, turn: 0, vt: 0, up: 0 }));
  const hand = { x: 0, y: 0, dx: 0, dy: 0 };
  let held: Thing | null = null;
  let over: HTMLElement | null = null;
  let byKey = false;
  let pressed: { pointer: number; x: number; y: number; fresh: boolean } | null = null;
  let frame = 0;
  let last = 0;

  const nameOf = (thing: Thing) => thing.element.getAttribute('aria-label')!;
  const taken = (place: HTMLElement) => things.some((thing) => thing !== held && thing.place === place);
  const fits = (thing: Thing, place: HTMLElement) => !taken(place) && (place.dataset.home ? place.dataset.home === thing.element.dataset.item : place.dataset.takes!.split(' ').includes(thing.element.dataset.item!));

  function middle(element: HTMLElement) {
    const box = root.getBoundingClientRect();
    const own = element.getBoundingClientRect();
    return { x: own.left + own.width / 2 - box.left, y: own.top + own.height / 2 - box.top };
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping, swing, lift } = read();
    let busy = false;
    for (const thing of things) {
      const home = middle(thing.element.parentElement!);
      const spot = middle(thing.place);
      const wanted = thing === held ? (byKey ? { x: middle(over!).x, y: middle(over!).y - 16 } : { x: hand.x - hand.dx, y: hand.y - hand.dy }) : spot;
      const goal = { x: wanted.x - home.x, y: wanted.y - home.y };
      const ax = (goal.x - thing.x) * stiffness - thing.vx * damping;
      const ay = (goal.y - thing.y) * stiffness - thing.vy * damping;
      thing.vx += ax * seconds;
      thing.vy += ay * seconds;
      thing.x += thing.vx * seconds;
      thing.y += thing.vy * seconds;
      const lean = thing === held ? Math.max(-38, Math.min(38, thing.vx * swing)) : 0;
      thing.vt += ((lean - thing.turn) * 190 - thing.vt * 15) * seconds;
      thing.turn += thing.vt * seconds;
      thing.up += ((thing === held ? 1 : 0) - thing.up) * (1 - Math.exp(-18 * seconds));
      if (calm.matches) Object.assign(thing, { x: goal.x, y: goal.y, vx: 0, vy: 0, turn: 0, vt: 0, up: thing === held ? 1 : 0 });
      const still = Math.hypot(goal.x - thing.x, goal.y - thing.y) < 0.1 && Math.hypot(thing.vx, thing.vy) < 2 && Math.abs(lean - thing.turn) < 0.05 && Math.abs(thing.vt) < 0.5;
      if (still && thing !== held) Object.assign(thing, { x: goal.x, y: goal.y, vx: 0, vy: 0, turn: 0, vt: 0, up: 0 });
      busy ||= !still;
      thing.element.style.transform = `translate(${thing.x.toFixed(1)}px, ${thing.y.toFixed(1)}px) rotate(${thing.turn.toFixed(2)}deg) scale(${(1 + (lift - 1) * thing.up).toFixed(3)})`;
      thing.element.style.zIndex = thing === held || !still ? '2' : '1';
    }
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function mark() {
    for (const place of places) {
      place.toggleAttribute('data-taken', taken(place));
      place.toggleAttribute('data-over', held !== null && place === over);
      place.toggleAttribute('data-fits', held !== null && fits(held, place));
    }
  }

  function pick(thing: Thing, keyed: boolean) {
    held = thing;
    byKey = keyed;
    over = thing.place;
    thing.element.setAttribute('aria-pressed', 'true');
    root.toggleAttribute('data-carrying', !keyed);
    told(thing.element.dataset.item!, '', `Carrying ${nameOf(thing)}${keyed ? '. Arrow keys choose a place' : ''}`);
    mark();
    wake();
  }

  function put() {
    if (!held) return;
    const thing = held;
    const good = over !== null && fits(thing, over);
    const moved = good && over !== thing.place;
    if (good) thing.place = over!;
    else Object.assign(thing, { vx: thing.vx + 260, vt: 500 });
    held = null;
    thing.element.toggleAttribute('data-placed', thing.place.dataset.place !== undefined);
    thing.element.setAttribute('aria-pressed', 'false');
    root.toggleAttribute('data-carrying', false);
    mark();
    told(thing.element.dataset.item!, moved ? thing.place.dataset.place ?? '' : '', good ? `${nameOf(thing)} is on ${thing.place.dataset.name}` : `${nameOf(thing)} does not belong there`);
    wake();
  }

  function aim(event: PointerEvent) {
    const box = root.getBoundingClientRect();
    hand.x = event.clientX - box.left;
    hand.y = event.clientY - box.top;
    const thing = held!;
    const centre = { x: hand.x - hand.dx, y: hand.y - hand.dy };
    const near = places
      .map((place) => ({ place, far: Math.hypot(middle(place).x - centre.x, middle(place).y - centre.y) }))
      .filter(({ place, far }) => far < Math.max(place.offsetWidth, place.offsetHeight) * 0.62)
      .sort((a, b) => a.far - b.far)[0];
    const next = near?.place ?? null;
    if (next !== over) {
      over = next;
      mark();
    }
    wake();
  }

  function down(event: PointerEvent) {
    if (event.button !== 0) return;
    if (held) {
      aim(event);
      pressed = { pointer: event.pointerId, x: event.clientX, y: event.clientY, fresh: false };
      return;
    }
    const thing = things.find(({ element }) => element.contains(event.target as Node));
    if (!thing) return;
    const box = root.getBoundingClientRect();
    const centre = middle(thing.element);
    Object.assign(hand, { x: event.clientX - box.left, y: event.clientY - box.top });
    Object.assign(hand, { dx: hand.x - centre.x, dy: hand.y - centre.y });
    pressed = { pointer: event.pointerId, x: event.clientX, y: event.clientY, fresh: true };
    root.setPointerCapture(event.pointerId);
    pick(thing, false);
  }

  function up(event: PointerEvent) {
    if (pressed?.pointer !== event.pointerId) return;
    const far = Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y);
    const { fresh } = pressed;
    pressed = null;
    if (fresh && far < 8) return;
    put();
  }

  function key(event: KeyboardEvent) {
    const thing = things.find(({ element }) => element === event.target);
    if (!thing) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (held === thing) put();
      else if (!held) pick(thing, true);
    } else if (event.key === 'Escape' && held) {
      over = held.place;
      put();
    } else if (/^Arrow/.test(event.key) && held) {
      event.preventDefault();
      byKey = true;
      const free = places.filter((place) => !taken(place) && (!place.dataset.home || place.dataset.home === thing.element.dataset.item));
      const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
      over = free[(free.indexOf(over!) + step + free.length) % free.length]!;
      told(thing.element.dataset.item!, '', `Over ${over.dataset.name}`);
      mark();
      wake();
    }
  }

  root.addEventListener('pointerdown', down, { signal: quit.signal });
  root.addEventListener('pointermove', (event) => held && !(byKey && !pressed) && aim(event), { signal: quit.signal });
  root.addEventListener('pointerup', up, { signal: quit.signal });
  root.addEventListener('pointercancel', () => held && ((over = held.place), (pressed = null), put()), { signal: quit.signal });
  root.addEventListener('keydown', key, { signal: quit.signal });
  const resized = new ResizeObserver(() => {
    for (const thing of things) {
      const [home, spot] = [middle(thing.element.parentElement!), middle(thing.place)];
      if (thing !== held) Object.assign(thing, { x: spot.x - home.x, y: spot.y - home.y });
    }
    wake();
  });
  resized.observe(root);

  return {
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.carry {
  position: relative;
}
.carry[data-carrying],
.carry[data-carrying] * {
  cursor: none;
}
.carry-item {
  position: relative;
  display: block;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: grab;
  touch-action: none;
  transform-origin: 50% 12%;
}
.carry-item:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 4px;
  border-radius: 8px;
}
.carry-place {
  display: grid;
  place-items: center;
}
.carry-said {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.carry-item > * {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .carry-item:hover > * {
    scale: 1.06;
  }
}
@media (prefers-reduced-motion: reduce) {
  .carry-item > * {
    transition: none;
  }
}
`;
