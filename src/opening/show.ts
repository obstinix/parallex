import { drawArt, type Lettering } from '@/cloth/print.ts';
import { createLoom } from '@/cloth/loom.ts';
import { createWeave, type Hand, type Memory, type Traits, type Weave } from '@/cloth/weave.ts';
import type { Run } from '@/machine/run.ts';

export type Phase = 'whole' | 'torn' | 'open' | 'sewing';
export type Show = NonNullable<ReturnType<typeof createShow>>;
type Hooks = { phase: (phase: Phase) => void; covered: (on: boolean) => void; under: (left: boolean, right: boolean) => void; ready: () => void; lost: () => void };
type Point = readonly [number, number];

const FRAME = 1000 / 60;
const TRAITS: Traits = { strength: 1, weight: 1, wind: 1, slack: 0.012 };
const WIDE: Point[] = [[0.845, 0.29], [0.7, 0.5], [0.36, 1.03]];
const TALL: Point[] = [[0.78, 0.2], [0.56, 0.52], [0.24, 1.02]];
const ENOUGH = 0.42;
const BUDGET = 4;
const SEAMS = 'tuggernaut-seams';

const along = (points: Point[], share: number): Point => {
  const s = Math.min(1, Math.max(0, share));
  const [a, b, c] = points as [Point, Point, Point];
  const mix = (k: 0 | 1) => (1 - s) ** 2 * a[k] + 2 * s * (1 - s) * b[k] + s * s * c[k];
  return [mix(0), mix(1)];
};

export function createShow(scene: HTMLElement, canvas: HTMLCanvasElement, machine: { current: Run | null }, hooks: Hooks) {
  let loom: ReturnType<typeof createLoom>;
  try {
    loom = createLoom(canvas);
  } catch {
    loom = null;
  }
  if (!loom) return null;
  const made = loom;
  const quit = new AbortController();
  const listen = { signal: quit.signal };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const art = document.createElement('canvas');

  let [width, height, ratio] = [0, 0, 1];
  let weave!: Weave;
  let hand: Hand | null = null;
  let pull: { hand: Hand | null; share: number; speed: number } | null = null;
  let carried = 0;
  let scrollHand: Hand | null = null;
  let pointer = -1;
  let tookDown = false;
  let phase: Phase = 'whole';
  let covered = true;
  let frame = 0;
  let last = 0;
  let owed = 0;
  let time = 0;
  let relief = 0;
  let visible = true;
  let releaseAt = 0;
  let ticks = 0;
  let nick = 0;
  let clothDone = false;
  let thick = 1;
  let cost = 0;
  let weighed = 0;

  const isTall = () => width < height;
  const route = () => (isTall() ? TALL : WIDE);

  function letters(): Lettering[] {
    const box = scene.getBoundingClientRect();
    return [...scene.querySelectorAll<HTMLElement>('[data-printed]')].map((element) => {
      const style = getComputedStyle(element);
      const lines: Lettering['lines'] = [];
      const range = document.createRange();
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const pen = art.getContext('2d')!;
      pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const metrics = pen.measureText('M');
      const [rise, fall] = [Math.round(metrics.fontBoundingBoxAscent), Math.round(metrics.fontBoundingBoxDescent)];
      while (walker.nextNode()) {
        const node = walker.currentNode as Text;
        let from = 0;
        let before: DOMRect | null = null;
        const text = node.data;
        const push = (to: number) => {
          const words = text.slice(from, to).trimEnd();
          if (!words.trim()) return;
          range.setStart(node, from);
          range.setEnd(node, from + words.length);
          const line = range.getBoundingClientRect();
          lines.push({ text: words, x: line.left - box.left, base: Math.round((line.top - box.top + (line.height - rise - fall) / 2 + rise) * ratio) / ratio, width: line.width });
        };
        for (let at = 0; at < text.length; at++) {
          range.setStart(node, at);
          range.setEnd(node, at + 1);
          const each = range.getClientRects()[0];
          if (!each || !text[at]!.trim()) continue;
          if (before && each.top > before.bottom - before.height * 0.4) {
            push(at);
            from = at;
          }
          before = each;
        }
        push(text.length);
      }
      const stretch = Number.parseFloat(style.fontStretch) < 80 ? 'condensed' : 'normal';
      return { font: pen.font, spacing: style.letterSpacing === 'normal' ? '0px' : style.letterSpacing, stretch, lines };
    });
  }

  function dye() {
    const style = getComputedStyle(scene);
    const of = (name: string) => style.getPropertyValue(name).trim();
    made.wear({ indigo: of('--indigo'), weft: of('--weft'), topstitch: of('--topstitch') }, document.documentElement.dataset.ground === 'night');
    made.printed(drawArt(art, { width, height, ratio, ink: of('--lettering'), stitch: of('--topstitch'), dark: of('--machine'), letters: letters() }));
  }

  function spin(memory: Memory | null) {
    const cell = Math.max(11, Math.min(17, Math.sqrt((width * height) / 5900))) * thick;
    weave = createWeave(width, height, cell, () => TRAITS);
    if (memory) weave.recall(memory);
  }

  function firstNick() {
    const [x, y] = isTall() ? [0.63, 0.165] : [0.78, 0.235];
    const long = isTall() ? width * 0.25 : width * 0.105;
    weave.slit(x * width, y * height, long, long * 0.5);
    nick = weave.torn;
  }

  function fit() {
    const box = scene.getBoundingClientRect();
    if (Math.abs(box.width - width) < 1 && Math.abs(box.height - height) < 1) return false;
    const memory = width ? weave.remember() : stored();
    const first = !width;
    [width, height, ratio] = [box.width, box.height, Math.min(2, devicePixelRatio || 1)];
    made.fit(width, height, ratio);
    letGo();
    spin(memory);
    if (first || (!weave.torn && phase === 'whole')) firstNick();
    dye();
    return true;
  }

  const stored = (): Memory | null => {
    try {
      const seams = JSON.parse(sessionStorage.getItem(SEAMS) ?? 'null') as Memory['seams'] | null;
      return seams ? { seams, rips: [], gone: false } : null;
    } catch {
      return null;
    }
  };

  function keepSeams() {
    try {
      sessionStorage.setItem(SEAMS, JSON.stringify(weave.remember().seams));
    } catch {
      return;
    }
  }

  function turn(next: Phase) {
    if (next === phase) return;
    phase = next;
    hooks.phase(next);
    if (next === 'open') cover(false);
  }

  function cover(on: boolean) {
    if (on === covered) return;
    covered = on;
    hooks.covered(on);
  }

  function letGo() {
    for (const each of [hand, scrollHand, pull?.hand]) if (each) weave.letGo(each);
    hand = scrollHand = null;
    pull = null;
  }

  function drop() {
    letGo();
    weave.release();
    turn('open');
  }

  function grabNear([x, y]: Point) {
    for (const [dx, dy] of [[0, 0], [-0.03, 0.05], [0.03, 0.06], [-0.06, 0.1], [0, 0.14], [-0.1, 0.02], [0.05, -0.08]] as const) {
      const found = weave.grab((x + dx) * width, (y + dy) * height, 44);
      if (found?.grip.length) return found;
    }
    return null;
  }

  function tear() {
    if (phase === 'open' || weave.drop !== 'none' || weave.sewing) return;
    if (calm.matches) {
      still(true);
      return;
    }
    letGo();
    if (weave.torn > nick + 90) return drop();
    const grip = grabNear(along(route(), 0));
    pull = { hand: grip, share: 0, speed: 1 / (isTall() ? 104 : 118) };
  }

  function sew() {
    if (weave.sewing || (!weave.rips.length && weave.drop === 'none')) return;
    letGo();
    clothDone = false;
    if (calm.matches) {
      still(false);
      return;
    }
    if (weave.sew()) turn('sewing');
  }

  function rip(steps: number) {
    const grip = grabNear(along(route(), 0));
    for (let n = 0; n < steps; n++) {
      if (grip) {
        const [x, y] = along(route(), (n / steps) * 0.82);
        [grip.x, grip.y] = [x * width, y * height];
      }
      weave.step(n * FRAME);
    }
    if (grip) weave.letGo(grip);
    for (let n = 0; n < 40; n++) weave.step((steps + n) * FRAME);
  }

  function still(open: boolean) {
    const memory = weave.remember();
    spin({ seams: memory.seams, rips: [], gone: false });
    if (open) {
      firstNick();
      rip(isTall() ? 92 : 106);
    } else {
      weave.recall({ seams: [], rips: memory.rips, gone: false });
      weave.sew();
      for (let n = 0; n < 420 && weave.sewing; n++) weave.step(n * FRAME);
      for (let n = 0; n < 40; n++) weave.step(n * FRAME);
      keepSeams();
    }
    relief = 1;
    made.draw(weave, 0, 1, lean());
    turn(open ? 'torn' : 'whole');
    cover(!open);
  }

  function lean(): [number, number] {
    const [x, y] = machine.current?.lightAt() ?? [width * 0.62, height * 0.1];
    return [((width * 0.5 - x) / width) * 0.5, 0.34 + ((height * 0.5 - y) / height) * 0.3];
  }

  const shareOfScroll = () => {
    const room = scene.parentElement!.offsetHeight - scene.offsetHeight;
    return room > 0 ? Math.min(1, Math.max(0, -scene.parentElement!.getBoundingClientRect().top / room)) : 0;
  };

  function byScroll() {
    if (phase === 'open' || weave.sewing || weave.drop !== 'none') return;
    const now = shareOfScroll();
    if (now <= carried + 0.002 || hand || pull) return;
    if (now > 0.97) {
      carried = now;
      return drop();
    }
    if (now < 0.04) return;
    scrollHand ??= grabNear(along(route(), carried ? Math.max(0, carried - 0.05) : 0));
    carried = now;
  }

  function steerHands() {
    if (pull) {
      pull.share += pull.speed;
      const s = Math.min(1, pull.share);
      const [x, y] = along(route(), s * s * (3 - 2 * s));
      if (pull.hand) [pull.hand.x, pull.hand.y] = [x * width, y * height];
      if (pull.share >= 1.02) drop();
      return;
    }
    if (!scrollHand) return;
    const [x, y] = along(route(), carried * 1.04);
    const [dx, dy] = [x * width - scrollHand.x, y * height - scrollHand.y];
    const far = Math.hypot(dx, dy);
    const pace = Math.min(1, 34 / (far || 1));
    scrollHand.x += dx * pace;
    scrollHand.y += dy * pace;
  }

  function weigh(spent: number) {
    weighed++;
    if (weighed < 6) return;
    cost = cost ? cost + (spent - cost) * 0.08 : spent;
    if (weighed === 30 && cost > BUDGET && thick === 1 && phase === 'whole' && !hand) {
      thick = Math.min(1.75, Math.sqrt(cost / (BUDGET * 0.72)));
      const memory = weave.remember();
      spin({ ...memory, rips: [] });
      firstNick();
      relief = 0;
      return;
    }
    if (weighed % 30 === 0) weave.strive(Math.max(5, Math.min(9, Math.round((9 * BUDGET) / Math.max(BUDGET, cost)))));
  }

  function step() {
    time += FRAME;
    ticks++;
    relief = Math.min(1, relief + 1 / 70);
    steerHands();
    if (!clothDone) {
      const began = performance.now();
      weave.step(time, phase === 'open' ? [] : (machine.current?.bumps() ?? []));
      weigh(performance.now() - began);
    }
    if (phase === 'sewing' && !weave.sewing) {
      keepSeams();
      nick = 0;
      carried = shareOfScroll();
      turn('whole');
    }
    if (phase === 'whole' && weave.torn > nick + 7) turn('torn');
    if (ticks % 10 === 0) hooks.under(weave.over(74, 38), weave.over(width - Math.min(200, width * 0.2), 38));
    if (ticks % 12 === 0 && phase === 'torn' && !hand && !pull) {
      const open = weave.share();
      releaseAt = open > ENOUGH ? releaseAt || ticks : 0;
      if (releaseAt && ticks - releaseAt > 20) drop();
    }
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    owed = Math.min(owed + (last ? now - last : FRAME), FRAME * 2);
    last = now;
    let any = false;
    while (owed >= FRAME * 0.98) {
      owed -= FRAME;
      machine.current?.step(phase === 'whole' && ticks % 8 !== 0);
      step();
      any = true;
    }
    if (!any) return;
    if (phase !== 'whole' || ticks % 3 === 0) machine.current?.draw(now);
    if (!clothDone) made.draw(weave, time, relief, lean());
    if (weave.drop === 'gone' && !weave.loose.length && !clothDone) {
      clothDone = true;
      canvas.style.visibility = 'hidden';
    } else if (!clothDone) canvas.style.visibility = '';
  }

  function run() {
    const should = visible && !document.hidden && !calm.matches;
    machine.current?.sleep(!should);
    if (should === Boolean(frame)) return;
    if (!should) {
      cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    last = 0;
    owed = 0;
    frame = requestAnimationFrame(tick);
  }

  const local = (event: PointerEvent) => {
    const box = scene.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top] as const;
  };
  const ofCloth = (event: Event) => !(event.target as Element).closest?.('[data-above]');

  scene.addEventListener('pointerdown', (event) => {
    if (!event.isTrusted) return;
    tookDown = false;
    if (event.button !== 0 || !ofCloth(event) || phase === 'open' || weave.sewing) return;
    const [x, y] = local(event);
    if (!weave.over(x, y)) return;
    event.stopPropagation();
    if (event.pointerType === 'mouse') event.preventDefault();
    tookDown = true;
    if (calm.matches) return;
    letGo();
    hand = weave.grab(x, y);
    if (!hand) return;
    pointer = event.pointerId;
    scene.setPointerCapture(pointer);
    scene.toggleAttribute('data-held', true);
  }, { ...listen, capture: true });

  scene.addEventListener('pointermove', (event) => {
    const [x, y] = local(event);
    machine.current?.lampOn(event.clientX, event.clientY);
    if (hand && event.pointerId === pointer) {
      [hand.x, hand.y] = [x, y];
      event.stopPropagation();
      return;
    }
    if (event.pointerType === 'mouse' && event.buttons === 0) cover(ofCloth(event) && phase !== 'open' && weave.over(x, y));
  }, { ...listen, capture: true });

  const end = (event: PointerEvent) => {
    if (event.pointerId !== pointer) return;
    scene.toggleAttribute('data-held', false);
    if (hand) weave.letGo(hand);
    hand = null;
    pointer = -1;
  };
  scene.addEventListener('pointerup', end, listen);
  scene.addEventListener('pointercancel', end, listen);
  scene.addEventListener('click', (event) => {
    if (!tookDown || !ofCloth(event)) return;
    event.stopPropagation();
    event.preventDefault();
    tookDown = false;
  }, { ...listen, capture: true });
  scene.addEventListener('focusin', (event) => {
    if (phase === 'torn' && (event.target as Element).closest('[data-machine]') && (event.target as Element).matches(':focus-visible')) drop();
  }, listen);

  window.addEventListener('scroll', byScroll, { ...listen, passive: true });
  window.addEventListener('resize', () => {
    if (fit()) {
      if (calm.matches) still(phase !== 'whole');
      else made.draw(weave, time, relief, lean());
    }
  }, listen);
  document.addEventListener('visibilitychange', run, listen);
  calm.addEventListener('change', () => {
    run();
    if (calm.matches && phase !== 'open') still(true);
  }, listen);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    run();
  });
  seen.observe(scene);
  const ground = new MutationObserver(() => {
    dye();
    if (calm.matches) made.draw(weave, time, relief, lean());
  });
  ground.observe(document.documentElement, { attributes: true, attributeFilter: ['data-ground'] });
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    frame = 0;
    hooks.lost();
  }, listen);

  fit();
  if (calm.matches) still(true);
  else {
    for (let n = 0; n < 3; n++) weave.step(n * FRAME);
    made.draw(weave, 0, 0, lean());
  }
  hooks.ready();
  run();
  if (shareOfScroll() > 0.9 && !calm.matches) {
    carried = 1;
    weave.recall({ seams: [], rips: [], gone: true });
    turn('open');
    cover(false);
  }

  return {
    tear,
    sew,
    wake: run,
    get weave() {
      return weave;
    },
    stop() {
      quit.abort();
      cancelAnimationFrame(frame);
      seen.disconnect();
      ground.disconnect();
      made.dispose();
    },
  };
}
