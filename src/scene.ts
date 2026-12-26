/** The opening: one finished page, pulled apart into its five real layers, flown through, and put back as another page. */
import { defaults, parse, withValues, type Component, type Values } from './core.ts';
import { wordmark } from './mark.ts';
import { between, clamp, ease, lerp, mount, settle } from './mount.ts';
import { click } from './sound';
import { composed, FRAME, LAYERS, NARROW, WIDE } from './page.ts';

const files = import.meta.glob<string>(['../library/animated-backgrounds/paper-relief.html', '../library/interactive-cards/tilt-card.html', '../library/cards/event-ticket.html', '../library/text/weight-wave.html', '../library/buttons/magnetic-button.html', '../library/micro-interactions/number-stepper.html', '../library/text/endless-band.html'], { query: '?raw', import: 'default', eager: true });
const all = new Map(Object.entries(files).map(([path, s]) => { const c = parse(path, s.replaceAll('\r\n', '\n')); return [c.id, c]; }));
export const get = (id: string): Component => all.get(id)!;

/** Each chapter shows lines that are really in the component. `code` throws if a line is ever edited away. */
export const CHAPTERS: { layer: number; id: string; title: string; text: string; code: string[] }[] = [
  { layer: 4, id: 'endless-band', title: 'Motion', text: 'On top, the part that never stops. One animation moves by exactly one copy of the line, so nobody finds the seam.', code: ['class="px-endless-band" data-speed="90"', "{ transform: `translateX(${-w}px)` }", 'duration: w / band.dataset.speed * 1000'] },
  { layer: 3, id: 'magnetic-button', title: 'Buttons', text: 'Next, the parts you press. This one leans towards the pointer before you reach it.', code: ['type="button" data-pull="0.3"', 'near = Math.hypot(dx, dy) < b.width', 'x = near ? dx * pull : 0;', 'button.style.transform = `translate(${x}px,${y}px)`'] },
  { layer: 2, id: 'weight-wave', title: 'Type', text: 'Then the words. Each letter measures its distance to the pointer and gains weight.', code: ['class="px-weight-wave" data-reach="220"', 's.style.fontWeight = Math.round(300 + 600 * Math.max(0, 1 - d / reach))'] },
  { layer: 1, id: 'event-ticket', title: 'Cards', text: 'Under them, the things you came for. The notches are cut by a mask, so whatever lies below shows through.', code: ['--notch:14px', 'mask:radial-gradient(circle var(--notch) at calc(100% - 128px) 0,#0000 98%,#000)'] },
  { layer: 0, id: 'paper-relief', title: 'Background', text: 'At the bottom, the ground. A shader cuts one terrain at several heights and lights it from your side.', code: ['data-relief="55"', 'vec2 q=p+eye*relief*i*.055;', 'c=mix(c,sheet,smoothstep(cut+w,cut-w,h));'] },
];
for (const c of CHAPTERS) { const x = get(c.id), source = x.css + x.html + x.js; for (const line of c.code) if (!source.includes(line)) throw new Error(`${c.id} no longer contains: ${line}`); }
export const optionOf = (id: string, line: string) => get(id).options.find((o) => line.includes(o.key))!;

export interface Scene { stop(): void; lift(layer: number | null): void; set(id: string, values: Values): void; page(): string }
const START = .1, END = .84;
/** Where the camera looks in each chapter: the middle of its component, measured from the middle of the page. */
const AIM = { wide: [[0, 290], [55, -48], [-70, -230], [40, 110], [0, 0]], tall: [[0, 278], [-90, -90], [0, -262], [0, -26], [0, -30]] } as const;

export function scene(root: HTMLElement, on: { layer(n: number): void; chapter(n: number): void; landed(is: boolean): void }): Scene {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T & HTMLElement>(s)!, off = new AbortController(), listen = { signal: off.signal };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, stack = $('.stack'), track = root, stage = $('.stage');
  const values: Record<string, Values> = {};
  if (!document.getElementById('css-frame')) { const s = document.createElement('style'); s.id = 'css-frame'; s.textContent = FRAME.replace(/^(\.px)/gm, '.stack $1'); document.head.append(s); }

  // The phone gets its own portrait page. It is not the desktop one made small.
  const upright = matchMedia('(max-width: 759px), (max-width: 1100px) and (orientation: portrait)');
  let tall = upright.matches, size: readonly [number, number] = tall ? NARROW : WIDE;
  const slats = () => {
    const rows = tall ? ['PARA', 'LLEX'] : ['PARALLEX'], front = rows.length - 1;
    $('.word.back').innerHTML = wordmark(rows, (r, s) => !(r === front && s === 2)); $('.word.front').innerHTML = wordmark(rows, (r, s) => r === front && s === 2);
  };
  slats();

  const pull = LAYERS.map(() => ({ at: 0, v: 0, goal: 0, held: false })), pieces: { el: HTMLElement; body: HTMLElement; n: number; k: number }[] = [];
  const layers = LAYERS.map((l, n) => {
    const el = document.createElement('div'); el.className = 'layer'; el.innerHTML = '<i class="crop"></i>';
    l.pieces.forEach((p, k) => {
      const box = document.createElement('div'), body = document.createElement('div');
      box.className = `piece at-${p.id}${p.solid ? ' solid' : ''}${p.white ? ' white' : ''}${p.sheet ? ' sheet' : ''}`; body.className = 'body'; box.append(body); el.append(box); pieces.push({ el: box, body, n, k });
    });
    stack.append(el); return el;
  });
  for (const { body, n, k } of pieces) mount(get(LAYERS[n]!.pieces[k]!.id), body);
  let night = false;
  const arrange = () => {
    size = tall ? NARROW : WIDE; stack.classList.toggle('tall', tall); stack.classList.toggle('night', night); Object.assign(stack.style, { width: `${size[0]}px`, height: `${size[1]}px`, margin: `${-size[1] / 2}px 0 0 ${-size[0] / 2}px` });
    for (const { el, body, n, k } of pieces) { const p = LAYERS[n]!.pieces[k]!; if (p.sheet) continue; const [x, y, zoom = 1] = (tall ? p.tall : p.wide)[night ? 1 : 0]; el.style.left = `${x}px`; el.style.top = `${y}px`; body.style.zoom = String(zoom); }
  };
  arrange();
  const turnTo = (dark: boolean) => { night = dark; arrange(); const p = pieces[0]!; mount(withValues(get('paper-relief'), values['paper-relief'] ?? {}), p.body); };

  // --- Pointer. A layer is chosen after a short rest on it, so crossing the scene on the way to a button changes nothing.
  let hot = 1, rest = 0, chosen: number | null = null;
  const choose = (n: number) => { if (n !== hot) { hot = n; click(.8 + n * .1); on.layer(n); } };
  const aim = { x: 0, y: 0 }, eye = { x: 0, y: 0, vx: 0, vy: 0 };
  addEventListener('pointermove', (e) => { if (!still && e.pointerType === 'mouse') { aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; } }, { ...listen, passive: true });
  let mode: 'open' | 'fly' | 'done' = 'open';
  pieces.forEach(({ el, n }) => {
    el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || mode === 'fly' || pull.some((q) => q.held)) return; clearTimeout(rest); rest = window.setTimeout(() => choose(n), 130); }, listen);
    el.addEventListener('pointerleave', () => clearTimeout(rest), listen);
    el.addEventListener('pointerdown', (e) => {
      const q = pull[n]!; if (mode !== 'open' || q.held || e.button) return;
      const y = e.clientY, from = q.goal, k = 1 / (scale * Math.sin(tilt * Math.PI / 180) || 1); q.held = true; clearTimeout(rest); choose(n); stage.classList.add('holding');
      const move = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; const to = from + (y - m.clientY) * k, top = 330, low = -120; q.goal = to > top ? top + (to - top) * .2 : to < low ? low + (to - low) * .2 : to; };
      const drop = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; q.held = false; q.goal = clamp(q.goal, -120, 330); stage.classList.remove('holding'); end.abort(); };
      const end = new AbortController(), o = { signal: AbortSignal.any([end.signal, off.signal]) }; addEventListener('pointermove', move, o); addEventListener('pointerup', drop, o); addEventListener('pointercancel', drop, o);
    }, listen);
  });

  // --- Camera.
  let edge = 16, mark = 206, panel = 0;
  let p = -1, w = innerWidth, h = innerHeight, last = 0, frame = 0, scale = 1, tilt = 0, chapter = -2, landed = false;
  const born = performance.now(), rows = [...root.querySelectorAll<SVGGElement>('.word [data-slat]')];
  const resize = () => { w = innerWidth; h = stage.clientHeight; edge = w < 760 ? 16 : 24; mark = Math.min(w - edge * 2, h * .56) * .575; panel = 0; const t = upright.matches; if (t !== tall) { tall = t; slats(); rows.splice(0, rows.length, ...root.querySelectorAll<SVGGElement>('.word [data-slat]')); arrange(); } };
  addEventListener('resize', resize, listen); resize();

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
    const goal = clamp((scrollY - track.offsetTop) / (track.offsetHeight - h)); p = p < 0 || still ? goal : p + (goal - p) * (1 - Math.exp(-dt * 8)); if (Math.abs(goal - p) < 1e-5) p = goal;
    for (const a of ['x', 'y'] as const) { const v = a === 'x' ? 'vx' : 'vy'; eye[v] += ((aim[a] - eye[a]) * 46 - eye[v] * 12) * dt; eye[a] += eye[v] * dt; }
    const x = eye.x, y = eye.y, intro = still ? 1 : settle((now - born - 700) / 1700);

    const fly = between(p, START * .35, START * 1.5) * (1 - between(p, END - .05, END + .05)), flat = between(p, END - .02, END + .08);
    const along = clamp((p - START) / (END - START)) * CHAPTERS.length, i = Math.min(CHAPTERS.length - 1, Math.floor(along)), f = i + (i < CHAPTERS.length - 1 ? ease((along - i - .62) / .38) : 0);
    const next = p < START * .8 ? -1 : p > END ? CHAPTERS.length : Math.min(CHAPTERS.length - 1, Math.round(f));
    if (next !== chapter) { if (chapter > -2) click(.7 + next * .12); chapter = next; panel = 0; on.chapter(next); stage.dataset.at = next < 0 ? 'open' : next < CHAPTERS.length ? 'fly' : 'done'; mode = next < 0 ? 'open' : next < CHAPTERS.length ? 'fly' : 'done'; }
    const done = p > END + .045; if (done !== landed) { landed = done; on.landed(done); }
    if (night !== p > END + .015) turnTo(p > END + .015);

    // Open: seen from above at an angle. Fly: almost face on, far apart. Done: flat.
    const fit = tall ? Math.min(w / 390, (h - 174 - mark) / 464) : Math.min(w / 1440, h / 900), focus = 4 - f, lean = still ? 0 : Math.sin(f * 1.7 + .6);
    if (tall && !panel) panel = root.querySelector<HTMLElement>('.chapter.on')?.offsetHeight ?? 390;
    const o = tall ? { t: 54, r: -20, g: 112, s: .63, x: 4, y: -(edge + mark + 22) / 2 } : { t: 57, r: -38, g: 126, s: .8, x: 0, y: -96 };
    const g = tall ? { t: 14, r: 0, g: 560, s: .8, x: 0, y: -(panel - 20) / 2 } : { t: 18, r: 0, g: 720, s: .8, x: 284, y: 4 };
    const e = tall ? { s: .66, x: 0, y: -(edge + mark - 170) / 2 } : { s: .78, x: 86, y: -88 };
    const spots = tall ? AIM.tall : AIM.wide, j = Math.min(CHAPTERS.length - 1, i + 1), near = tall ? .9 : .82, ax = lerp(spots[i]![0], spots[j]![0], f - i) * fly * near, ay = lerp(spots[i]![1], spots[j]![1], f - i) * fly * near;
    const amount = intro * (1 - flat), mix = (a: number, b: number) => lerp(a, b, fly);
    tilt = mix(o.t, still ? 0 : g.t) * amount - y * mix(6, 5) * (1 - flat * .6); scale = lerp(e.s, mix(o.s, g.s), amount) * fit;
    const turn = mix(o.r, lean * 9) * amount - x * mix(8, 2) * amount, yaw = x * lerp(mix(4, 9), 5, flat), gap = mix(o.g, g.g) * amount;
    stack.style.transform = `translate3d(${((lerp(e.x * flat, mix(o.x, g.x), amount) - ax * g.s * amount) * fit).toFixed(1)}px,${(tall ? lerp(e.y, mix(o.y, g.y), amount) - ay * g.s * amount * fit : (lerp(e.y, mix(o.y, g.y), amount) - ay * g.s * amount) * fit).toFixed(1)}px,0) scale(${scale.toFixed(4)}) rotateX(${tilt.toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg) rotateZ(${turn.toFixed(3)}deg)`;
    const opened = clamp(gap / 70); stack.style.setProperty('--open', opened.toFixed(3)); stack.style.setProperty('--drop', `${(-gap + 2).toFixed(1)}px`); stack.style.setProperty('--shade', (opened * (1 - fly)).toFixed(3));
    layers.forEach((el, n) => {
      const q = pull[n]!; if (mode !== 'open') q.goal = 0; const want = q.goal + (chosen === n && mode === 'open' ? 64 : 0);
      if (still) q.at = want; else { q.v += ((want - q.at) * 210 - q.v * 21) * dt; q.at += q.v * dt; }
      // In flight the camera sinks from the top layer to the ground. What it has passed comes towards you and leaves.
      const z = lerp((n - 2) * gap, (n - focus) * gap, fly) + q.at, passed = clamp((n - focus - .12) / .5) * fly, ahead = clamp((focus - n) / 1.4) * fly * (n ? 1 : .35);
      el.style.transform = `translate3d(0,0,${z.toFixed(1)}px)`; el.style.opacity = ((1 - passed) * (1 - ahead * .86)).toFixed(3); el.style.visibility = passed > .98 ? 'hidden' : 'visible';
      el.classList.toggle('hot', n === hot && mode === 'open');
    });
    const enter = still ? 0 : (1 - settle((now - born) / 1500)) * 300, leave = between(p, .02, START * 1.25) * (1 - between(p, END - .02, END + .1));
    rows.forEach((s) => { const n = +s.dataset.slat!, v = [1, -.6, .35][n]!; s.style.transform = `translateX(${(v * (x * 7 + enter) + [1, -1, 1][n]! * leave * 1050).toFixed(2)}px)`; });
  };
  const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); if (e!.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(tick); } }); seen.observe(root);
  return {
    stop() { off.abort(); seen.disconnect(); cancelAnimationFrame(frame); clearTimeout(rest); stack.replaceChildren(); },
    lift(n) { chosen = n; if (n !== null) choose(n); },
    set(id, v) { values[id] = { ...values[id], ...v }; const at = pieces.find(({ n, k }) => LAYERS[n]!.pieces[k]!.id === id)!; mount(withValues(get(id), values[id]!), at.body); if (Object.keys(v)[0]!.startsWith('--')) at.body.firstElementChild!.setAttribute('style', Object.entries(v).map(([k, x]) => `${k}:${x}`).join(';')); },
    page: () => composed(get, values),
  };
}
export const first = (id: string) => defaults(get(id));
