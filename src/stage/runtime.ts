import { createClock } from './clock.ts';
import type { StyleText } from './instrument.ts';

export type Mount = { start: () => void | Promise<void>; refresh: () => void; stop: () => void };
export type PartBox = { name: string; selector: string };
export type Mark = { x: number; y: number; time: number };
export type Given = {
  values: string[];
  names: Record<string, number>;
  style: StyleText;
  styleSelector: string;
  parts: PartBox[];
  traced: string;
};
export type Recorded = { type: string; at: number; path: number[]; x: number; y: number; value?: string; init: Record<string, unknown> };

const LATHE = Symbol.for('lathe');

type Lathe = { draw: (scene: object, onto: object) => boolean };
const rush = { on: false, owed: new Map<object, () => void>() };

function borrow() {
  const mine = globalThis as unknown as Record<symbol, { lathes?: Lathe[] }>;
  try {
    const { lathes } = (parent as unknown as typeof mine)[LATHE] ?? {};
    if (parent === window || !lathes) return;
    const draw = (lathe: Lathe) => (scene: object, onto: object) => {
      if (!rush.on) return lathe.draw(scene, onto);
      rush.owed.set(onto, () => lathe.draw(scene, onto));
      return true;
    };
    mine[LATHE] = { lathes: lathes.map((lathe) => ({ ...lathe, draw: draw(lathe) })) };
  } catch {
    return;
  }
}
borrow();

const GESTURE_GAP = 500;
const KEPT_GESTURES = 9;
const MARK_EVERY = 15;
const SPARE = { least: 2, most: 6, wait: 60 };
const POINTER = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'click'] as const;
const KEYS = ['keydown', 'keyup'] as const;
const WRITTEN = 'textarea, input:not([type]), input[type=text], input[type=password], input[type=search]';

const readValue = (text: string) => (/^(0|[1-9]\d*)?(\.\d+)?$/.test(text) ? Number(text) : text);

const idle = () =>
  new Promise<number>((resolve) => {
    const ask = window.requestIdleCallback;
    if (ask) ask.call(window, (left) => resolve(Math.min(SPARE.most, Math.max(SPARE.least, left.timeRemaining() - 3))), { timeout: SPARE.wait });
    else window.setTimeout(() => resolve(SPARE.least), 16);
  });

function createStage() {
  const values: (number | string)[] = [];
  let given: Given | null = null;
  let mount: Mount | null = null;
  let parts: PartBox[] = [];
  let traced = '';
  let tracing = false;
  let replaying = false;
  let shownPart: string | null = null;
  let marks: Mark[] = [];
  let runs: Mark[][] = [];
  let lastMove = -1e9;
  let frames: number[] = [];
  let gestures: Recorded[][] = [];
  let lastInput = -1e9;
  let down = false;
  let film: Recorded[] | null = null;
  let act: { over: boolean } | null = null;
  let posed: { take: Recorded[]; next: number; from: number } | null = null;
  let hovered: Element | null = null;
  let hand: { x: number; y: number; down: boolean } | null = null;
  const reel = { take: [] as Recorded[], next: 0, from: 0 };
  const ears = {
    part: (_: string | null) => {},
    marks: (_: Mark[]) => {},
    state: () => {},
  };

  const clock = createClock((cost, now) => {
    frames.push(cost);
    if (frames.length > 180) frames.shift();
    sample(now);
  });

  const watchers = new Set<{ run: () => void; stop: () => void }>();
  const RealResizeObserver = window.ResizeObserver;
  window.ResizeObserver = class extends RealResizeObserver {
    constructor(run: ResizeObserverCallback) {
      super(run);
      watchers.add({ run: () => run([], this), stop: () => this.disconnect() });
    }
  };
  const given$ = EventTarget.prototype.addEventListener;
  const outside: [EventTarget, Parameters<EventTarget['addEventListener']>][] = [];
  const settingUp = { on: false };
  EventTarget.prototype.addEventListener = function (this: EventTarget, ...rest: Parameters<EventTarget['addEventListener']>) {
    if (settingUp.on && (this === window || this === document)) outside.push([this, rest]);
    return given$.apply(this ?? window, rest);
  };
  const capture = Element.prototype.setPointerCapture;
  Element.prototype.setPointerCapture = function (id) {
    if (!replaying) capture.call(this, id);
  };

  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (options) {
    if (!act) focus.call(this, options);
  };
  const intoView = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (options) {
    if (!act) intoView.call(this, options);
  };
  const showModal = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal = function () {
    if (act) this.open = true;
    else showModal.call(this);
  };

  const layer = document.createElement('canvas');
  const pen = layer.getContext('2d')!;
  Object.assign(layer.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '2147483647' });
  layer.setAttribute('aria-hidden', 'true');
  layer.dataset.stageLayer = '';

  const colour = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const inked = () => ['--straw', '--bronze', '--plum', '--peacock', '--pale'].map(colour);

  function paint() {
    const ratio = Math.min(devicePixelRatio, 2);
    if (layer.width !== innerWidth * ratio || layer.height !== innerHeight * ratio) {
      layer.width = innerWidth * ratio;
      layer.height = innerHeight * ratio;
    }
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, innerWidth, innerHeight);
    if (tracing) for (const run of [...runs, marks]) paintRun(run);
    if (shownPart) paintPart(shownPart);
    if (hand) paintHand(hand);
  }

  function paintHand({ x, y, down }: { x: number; y: number; down: boolean }) {
    pen.beginPath();
    pen.arc(x, y, down ? 11 : 14, 0, 2 * Math.PI);
    pen.fillStyle = colour('--ink');
    pen.globalAlpha = down ? 0.5 : 0.18;
    pen.fill();
    pen.globalAlpha = 1;
    pen.lineWidth = 2;
    pen.strokeStyle = colour('--sheet');
    pen.stroke();
  }

  function paintRun(run: Mark[]) {
    if (run.length < 2) return;
    const shades = inked();
    let fastest = 1;
    for (let i = 1; i < run.length; i++) fastest = Math.max(fastest, distance(run[i]!, run[i - 1]!));
    pen.lineWidth = 1;
    pen.strokeStyle = colour('--slate');
    pen.beginPath();
    for (const mark of run) pen.lineTo(mark.x, mark.y);
    pen.stroke();
    pen.lineWidth = 1.5;
    pen.lineCap = 'round';
    run.forEach((mark, index) => {
      const before = run[Math.max(0, index - 1)]!;
      const after = run[Math.min(run.length - 1, index + 1)]!;
      const angle = Math.atan2(after.y - before.y, after.x - before.x) + Math.PI / 2;
      const speed = distance(after, before) / 2 / fastest;
      const reach = 9 + 15 * speed;
      pen.strokeStyle = shades[Math.min(shades.length - 1, Math.floor(speed * shades.length))]!;
      pen.beginPath();
      pen.moveTo(mark.x - Math.cos(angle) * reach, mark.y - Math.sin(angle) * reach);
      pen.lineTo(mark.x + Math.cos(angle) * reach, mark.y + Math.sin(angle) * reach);
      pen.stroke();
    });
  }

  function paintPart(name: string) {
    const part = parts.find((each) => each.name === name);
    if (!part) return;
    pen.strokeStyle = colour('--peacock');
    pen.lineWidth = 2;
    for (const element of document.querySelectorAll(part.selector)) {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      const given = Number.parseFloat(style.borderTopLeftRadius) || 0;
      const radius = style.borderTopLeftRadius.endsWith('%') ? (given / 100) * box.width : given;
      pen.beginPath();
      const left = Math.max(4, box.left - 3);
      const top = Math.max(4, box.top - 3);
      const width = Math.min(innerWidth - 4, box.right + 3) - left;
      const height = Math.min(innerHeight - 4, box.bottom + 3) - top;
      const cut = width < box.width || height < box.height;
      pen.roundRect(left, top, width, height, cut ? 16 : Math.min(radius + 3, width / 2, height / 2));
      pen.stroke();
    }
  }

  const distance = (a: Mark, b: Mark) => Math.hypot(a.x - b.x, a.y - b.y);

  function sample(now: number) {
    const element = traced ? document.querySelector(traced) : null;
    if (element) {
      const box = element.getBoundingClientRect();
      const mark = { x: box.left + box.width / 2, y: box.top + box.height / 2, time: now };
      const last = marks.at(-1);
      if (last && now - last.time < MARK_EVERY) {
        if (tracing || shownPart) paint();
        return;
      }
      const moved = !last || distance(mark, last) > 0.12;
      if (moved && now - lastMove > 260) {
        if (marks.length > 2) runs = [];
        marks = last ? [{ ...last, time: now - 16 }, mark] : [mark];
      } else if (moved) marks.push(mark);
      if (moved) {
        lastMove = now;
        ears.marks(marks);
      }
    }
    if (tracing || shownPart) paint();
  }

  const pathOf = (element: Element) => {
    const path: number[] = [];
    for (let at = element; at.parentElement && at !== document.body; at = at.parentElement) {
      path.unshift([...at.parentElement.children].indexOf(at));
    }
    return path;
  };
  const elementAt = (path: number[]) =>
    path.reduce<Element>((element, index) => element.children[index] ?? element, document.body);
  const origin = () => ({ x: innerWidth / 2, y: innerHeight / 2 });

  function describe(event: Event, at: number): Recorded {
    const middle = origin();
    const mouse = event instanceof MouseEvent ? event : null;
    const key = event instanceof KeyboardEvent ? event : null;
    const pointer = event instanceof PointerEvent ? event : null;
    return {
      type: event.type,
      at,
      path: pathOf(event.target as Element),
      x: mouse ? mouse.clientX - middle.x : 0,
      y: mouse ? mouse.clientY - middle.y : 0,
      ...(event.type === 'input' && { value: (event.target as HTMLInputElement).value }),
      init: {
        bubbles: true,
        cancelable: true,
        composed: true,
        ...(mouse && { button: mouse.button, buttons: mouse.buttons, detail: mouse.detail }),
        ...(pointer && { pointerId: pointer.pointerId, pointerType: pointer.pointerType, isPrimary: true }),
        ...(key && { key: key.key, code: key.code }),
      },
    };
  }

  function endAct() {
    if (!act) return;
    act.over = true;
    if (hand?.down) {
      const middle = origin();
      document.elementFromPoint(hand.x, hand.y)?.dispatchEvent(
        new PointerEvent('pointercancel', { bubbles: true, pointerId: 1, clientX: middle.x, clientY: middle.y }),
      );
    }
    act = null;
    posed = null;
    hand = null;
    hovered = null;
    replaying = false;
    paint();
  }

  function record(event: Event) {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    if (event.type === 'input' && !event.target.matches(WRITTEN)) return;
    if (act) {
      endAct();
      if (!clock.rate) clock.setRate(1);
    }
    if (replaying) return;
    const now = clock.now();
    if (film) {
      const last = film.at(-1);
      const quick = event.type === 'pointermove' && last?.type === 'pointermove' && now - last.at <= 24;
      if (quick) film[film.length - 1] = describe(event, last.at);
      else film.push(describe(event, now));
    }
    if (event.type === 'pointermove' && !down) return;
    if (event.type === 'pointerdown') down = true;
    const fresh = event.type === 'pointerdown' || (event.type === 'keydown' && now - lastInput > GESTURE_GAP);
    if (fresh || !gestures.length) gestures.push([]);
    while (gestures.length > KEPT_GESTURES) gestures.shift();
    if (event.type === 'pointerup' || event.type === 'pointercancel') down = false;
    lastInput = now;
    gestures.at(-1)!.push(describe(event, now));
    ears.state();
  }

  function hover(next: Element | null, init: PointerEventInit) {
    const from = hovered?.isConnected ? hovered : null;
    hovered = next;
    if (from === next) return;
    const up = (element: Element | null) => {
      const line: Element[] = [];
      for (let at = element; at; at = at.parentElement) line.push(at);
      return line;
    };
    const tell = (type: string, element: Element, relatedTarget: Element | null, bubbles: boolean) =>
      element.dispatchEvent(new PointerEvent(type, { ...init, bubbles, cancelable: bubbles, relatedTarget }));
    if (from) tell('pointerout', from, next, true);
    for (const element of up(from)) if (!element.contains(next)) tell('pointerleave', element, next, false);
    if (next) tell('pointerover', next, from, true);
    for (const element of up(next).reverse()) if (!element.contains(from)) tell('pointerenter', element, from, false);
  }

  function send(event: Recorded) {
    const middle = origin();
    const init = { ...event.init, clientX: event.x + middle.x, clientY: event.y + middle.y };
    const keyed = event.type.startsWith('key');
    const target = elementAt(event.path);
    if (event.value !== undefined) {
      const kind = target instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
      Object.getOwnPropertyDescriptor(kind.prototype, 'value')!.set!.call(target, event.value);
      target.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if (!keyed) hover(target, init);
    target.dispatchEvent(new (keyed ? KeyboardEvent : PointerEvent)(event.type, init));
  }

  for (const type of [...POINTER, ...KEYS, 'input']) given$.call(document, type, record as EventListener, true);

  given$.call(document, 'pointermove', ((event: PointerEvent) => {
    let best: { name: string; area: number } | null = null;
    for (const part of parts) {
      for (const element of document.querySelectorAll(part.selector)) {
        const box = element.getBoundingClientRect();
        const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
        const area = box.width * box.height;
        if (inside && (!best || area < best.area)) best = { name: part.name, area };
      }
    }
    ears.part(best?.name ?? null);
  }) as EventListener);
  given$.call(document.documentElement, 'pointerleave', () => ears.part(null));

  function restyle() {
    if (!given?.style.length) return;
    const text = given.style.map((part) => (typeof part === 'number' ? String(values[part]) : part)).join('');
    const sheet = document.querySelector(given.styleSelector);
    if (sheet && sheet.textContent !== text) sheet.textContent = text;
  }

  async function begin() {
    settingUp.on = true;
    await mount?.start();
    settingUp.on = false;
    restyle();
  }

  async function reset() {
    mount?.stop();
    clock.clear();
    for (const watcher of watchers) watcher.stop();
    watchers.clear();
    for (const [target, rest] of outside) target.removeEventListener(rest[0], rest[1], rest[2] as EventListenerOptions);
    outside.length = 0;
    marks = [];
    runs = [];
    lastMove = -1e9;
    await begin();
  }

  async function rewind() {
    clock.setRate(0);
    replaying = true;
    hovered = null;
    hand = null;
    await reset();
    reel.next = 0;
    reel.from = clock.now();
  }

  async function feed() {
    while (reel.next < reel.take.length && reel.take[reel.next]!.at <= clock.now() - reel.from) {
      const event = reel.take[reel.next++]!;
      send(event);
      const middle = origin();
      if (event.type.startsWith('pointer')) hand = { x: event.x + middle.x, y: event.y + middle.y, down: event.init.buttons === 1 };
      await null;
    }
    paint();
  }

  return {
    values,
    ears,
    clock,
    prepare(next: Given) {
      given = next;
      parts = next.parts;
      traced = next.traced;
      next.values.forEach((value, index) => {
        values[index] = readValue(value);
      });
      for (const [name, index] of Object.entries(next.names)) {
        Object.defineProperty(window, name, { configurable: true, get: () => values[index] });
      }
    },
    async run(next: Mount) {
      mount = next;
      if (location.search === '?bare') document.documentElement.dataset.bare = '';
      document.documentElement.append(layer);
      await begin();
      document.documentElement.dataset.ready = '';
      ears.state();
    },
    change(changed: Record<number, string>) {
      for (const [index, value] of Object.entries(changed)) {
        values[Number(index)] = readValue(value);
      }
      restyle();
      marks = [];
      runs = [];
      mount?.refresh();
      for (const watcher of [...watchers]) watcher.run();
      window.dispatchEvent(new Event('resize'));
      paint();
    },
    show(part: string | null) {
      shownPart = part;
      paint();
    },
    trace(on: boolean) {
      tracing = on;
      paint();
    },
    film(on: boolean) {
      const made = film ?? [];
      film = on ? [] : null;
      const start = (made[0]?.at ?? 0) - 200;
      return made.map((event) => ({ ...event, at: Math.round(event.at - start), x: Math.round(event.x), y: Math.round(event.y) }));
    },
    async perform(take: Recorded[], until = Infinity) {
      if (replaying || act) return;
      const mine = { over: false };
      act = mine;
      replaying = true;
      const began = clock.now();
      const wait = async (time: number) => {
        while (!mine.over && clock.now() - began < Math.min(time, until)) await new Promise((resolve) => clock.real.frame(resolve));
        return mine.over || time > until;
      };
      for (const event of take) {
        if (await wait(event.at)) break;
        send(event);
        if (event.type.startsWith('pointer')) {
          const middle = origin();
          hand = { x: event.x + middle.x, y: event.y + middle.y, down: event.init.buttons === 1 };
          paint();
        }
        await null;
      }
      if (until < Infinity) {
        await wait(until);
        clock.setRate(0);
      }
      if (mine.over) return;
      if (until === Infinity) hover(null, { pointerType: 'mouse', pointerId: 1 });
      act = null;
      hand = null;
      replaying = false;
      paint();
    },
    async pose(take: Recorded[], until: number, taken: () => boolean) {
      if (replaying || act) return;
      const mine = { over: false };
      act = mine;
      replaying = true;
      clock.setRate(0);
      const from = clock.now();
      let next = 0;
      rush.on = true;
      while (!mine.over && !taken() && clock.now() - from < until) {
        const spare = await idle();
        const began = clock.real.now();
        do {
          while (next < take.length && take[next]!.at <= clock.now() - from) {
            send(take[next++]!);
            await null;
          }
          clock.step();
        } while (!mine.over && clock.now() - from < until && clock.real.now() - began < spare);
      }
      rush.on = false;
      for (const draw of rush.owed.values()) draw();
      rush.owed.clear();
      if (!mine.over) posed = { take, next, from };
    },
    async play() {
      clock.setRate(1);
      const mine = act;
      if (!posed || !mine) return;
      const { take, next, from } = posed;
      posed = null;
      for (const event of take.slice(next)) {
        while (!mine.over && clock.now() - from < event.at) await new Promise((resolve) => clock.real.frame(resolve));
        if (mine.over) return;
        send(event);
        if (event.type.startsWith('pointer')) {
          const middle = origin();
          hand = { x: event.x + middle.x, y: event.y + middle.y, down: event.init.buttons === 1 };
          paint();
        }
        await null;
      }
      hover(null, { pointerType: 'mouse', pointerId: 1 });
      act = null;
      hand = null;
      replaying = false;
      paint();
    },
    hold() {
      clock.setRate(0);
    },
    yield() {
      endAct();
      if (!clock.rate) clock.setRate(1);
    },
    endAct,
    async load(take: Recorded[]) {
      reel.take = take;
      await rewind();
    },
    async seek(time: number) {
      clock.setRate(0);
      if (time < clock.now() - reel.from - 1) await rewind();
      while (clock.now() - reel.from < time - 1) {
        await feed();
        clock.step();
      }
      await feed();
    },
    async roll(rate: number) {
      clock.setRate(rate);
      await feed();
      return clock.now() - reel.from;
    },
    scrub(share: number) {
      const room = [...document.querySelectorAll<HTMLElement>('body *')].find(
        (element) => element.scrollHeight > element.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(element).overflowY),
      );
      if (room) room.scrollTop = (room.scrollHeight - room.clientHeight) * share;
    },
    get canReplay() {
      return gestures.length > 0;
    },
    async replay() {
      const last = gestures.at(-1);
      if (!last || replaying) return;
      replaying = true;
      const rate = clock.rate || 1;
      clock.setRate(0);
      await reset();
      await new Promise((resolve) => clock.real.setTimeout(resolve, 0));
      for (const gesture of gestures.slice(0, -1)) {
        const moves = gesture.filter((event) => event.type === 'pointermove');
        const few = new Set(moves.filter((_, index) => index % Math.ceil(moves.length / 6) === 0 || index === moves.length - 1));
        for (const event of gesture) {
          if (event.type === 'pointermove' && !few.has(event)) continue;
          send(event);
          await null;
          clock.skip(32);
        }
        clock.skip(900);
      }
      frames = [];
      marks = [];
      runs = [];
      lastMove = -1e9;
      clock.setRate(rate);
      const start = last[0]!.at;
      const began = clock.now();
      for (const event of last) {
        while (clock.now() - began < event.at - start) await new Promise((resolve) => clock.real.frame(resolve));
        send(event);
        await null;
      }
      replaying = false;
    },
    reset,
    get cost() {
      if (frames.length < 8) return null;
      const sorted = [...frames].sort((a, b) => a - b);
      return {
        mean: frames.reduce((sum, each) => sum + each, 0) / frames.length,
        worst: sorted[Math.floor(sorted.length * 0.95)]!,
        frames: frames.length,
      };
    },
    ground(ground: string) {
      document.documentElement.dataset.ground = ground;
      paint();
    },
  };
}

export type Stage = ReturnType<typeof createStage>;

declare global {
  interface Window {
    stage: Stage;
    __v: (number | string)[];
    live: (index: number) => void;
  }
}

window.stage = createStage();
window.__v = window.stage.values;
window.live = () => {};
