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
const AIM = { wide: [[0, 290], [-30, 70], [-70, -230], [40, 110], [0, 0]], tall: [[0, 278], [-90, -90], [0, -262], [0, -26], [0, -30]] } as const;

export function scene(root: HTMLElement, on: { layer(n: number): void; chapter(n: number): void; landed(is: boolean): void }): Scene {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T & HTMLElement>(s)!, off = new AbortController(), listen = { signal: off.signal };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, stack = $('.stack'), track = root, stage = $('.stage');
  const values: Record<string, Values> = {};
  if (!document.getElementById('css-frame')) { const s = document.createElement('style'); s.id = 'css-frame'; s.textContent = FRAME.replace(/^(\.px)/gm, '.stack $1'); document.head.append(s); }

  // The phone gets its own portrait page. It is not the desktop one made small.
  const upright = matchMedia('(max-width: 759px), (max-width: 1100px) and (orientation: portrait)');
  let tall = upright.matches, size: readonly [number, number] = tall ? NARROW : WIDE;
  const back = $('.ground'); mount(withValues(get('paper-relief'), { 'data-sheets': '6', 'data-relief': '40', 'data-scale': '2' }), back, true); // drawn once: a second moving shader would be too much for a weak computer
  const slats = () => {
    const rows = tall ? ['PARA', 'LLEX'] : ['PARALLEX'];
    $('.word.back').innerHTML = wordmark(rows);
  };
  slats();

  const pull = LAYERS.map(() => ({ at: 0, v: 0, goal: 0, held: false })), pieces: { el: HTMLElement; body: HTMLElement; n: number; k: number }[] = [];
  const layers = LAYERS.map((l, n) => {
    const el = document.createElement('div'); el.className = 'layer'; el.innerHTML = `${n ? '<i class="film"></i>' : '<i class="slab"></i>'}<i class="crop"></i><i class="pin"></i>`;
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
  const turnTo = (dark: boolean) => { night = dark; arrange(); mount(withValues(get('paper-relief'), values['paper-relief'] ?? {}), pieces[0]!.body); };

  // --- Pointer. A layer is chosen after a short rest on it, so crossing the scene on the way to a button changes nothing.
  let hot = 1, rest = 0, chosen: number | null = null, named = false;
  const choose = (n: number) => { if (n !== hot) { hot = n; click(.8 + n * .1); on.layer(n); } };
  const aim = { x: 0, y: 0 }, eye = { x: 0, y: 0, vx: 0, vy: 0 };
  let shear = 0, shearGoal = 0, shearV = 0; const word = $('.word.back');
  addEventListener('pointermove', (e) => { const b = word.querySelector('svg')!.getBoundingClientRect(); shearGoal = !still && mode === 'open' && e.pointerType === 'mouse' && e.clientY > b.top && e.clientY < b.bottom + 24 ? (e.clientX / innerWidth - .5) * 2 : 0; if (!still && e.pointerType === 'mouse') { aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; } }, { ...listen, passive: true });
  let mode: 'open' | 'fly' | 'done' = 'open';
  pieces.forEach(({ el, n }) => {
    el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || mode === 'fly' || pull.some((q) => q.held)) return; clearTimeout(rest); rest = window.setTimeout(() => { choose(n); chosen = n; named = false; }, 110); }, listen);
    // It stays up for a moment, so a sheet that rises from under the pointer does not fall and rise again.
    el.addEventListener('pointerleave', () => { clearTimeout(rest); rest = window.setTimeout(() => { chosen = null; }, 700); }, listen);
    el.addEventListener('pointerdown', (e) => {
      const q = pull[n]!; if (mode !== 'open' || q.held || e.button) return;
      const y = e.clientY, from = q.goal, k = 1 / (scale * Math.sin(tilt * Math.PI / 180) || 1); q.held = true; clearTimeout(rest); choose(n); stage.classList.add('holding');
      const move = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; const to = from + (y - m.clientY) * k, top = 330, low = -120; q.goal = to > top ? top + (to - top) * .2 : to < low ? low + (to - low) * .2 : to; };
      const drop = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; q.held = false; q.goal = clamp(q.goal, -120, 330); stage.classList.remove('holding'); end.abort(); };
      const end = new AbortController(), o = { signal: AbortSignal.any([end.signal, off.signal]) }; addEventListener('pointermove', move, o); addEventListener('pointerup', drop, o); addEventListener('pointercancel', drop, o);
    }, listen);
  });

  // --- Camera.
  let resized = () => {}; let edge = 16, mark = 206, panel = 0, wordH = 140;
  let p = -1, w = innerWidth, h = innerHeight, last = 0, frame = 0, scale = 1, tilt = 0, chapter = -2, landed = false;
  const born = performance.now(), rows = [...root.querySelectorAll<SVGGElement>('.word [data-slat]')];
  const resize = () => { w = innerWidth; h = stage.clientHeight; edge = w < 760 ? 16 : 24; mark = Math.min(w - edge * 2, h * .56) * .575; wordH = Math.min(260, Math.max(88, h * .165)); panel = 0; const t = upright.matches; if (t !== tall) { tall = t; slats(); rows.splice(0, rows.length, ...root.querySelectorAll<SVGGElement>('.word [data-slat]')); arrange(); } resized(); };
  const room = () => tall ? { l: 12, r: w - 12, t: 122, b: h - mark - edge - 128 } : { l: Math.max(w * .3, 400), r: w - Math.max(210, w * .15), t: 84, b: h - wordH - edge - 44 };
  /** The largest size at which every corner of every sheet, seen in perspective, stays inside the room. */
  let pose = { t: 0, r: 0, g: 0, s: 1, x: 0, y: 0 };
  const fit = () => {
    const z = room(), t = tall ? 57 : 59, r = tall ? -24 : -25, g = tall ? 92 : 92, A = t * Math.PI / 180, B = r * Math.PI / 180, W = size[0] / 2 + (tall ? 4 : 14), H = size[1] / 2 + 6;
    let s = .4, x = (z.l + z.r) / 2 - w / 2, y = (z.t + z.b) / 2 - h / 2;
    for (let k = 0; k < 14; k++) {
      let l = 1e9, rr = -1e9, tt = 1e9, bb = -1e9;
      for (const q of [-2 * g - 24, 2 * g + 30]) for (const u of [-W, W]) for (const v of [-H, H]) {
        const X = u * Math.cos(B) - v * Math.sin(B), Y0 = u * Math.sin(B) + v * Math.cos(B), Y = Y0 * Math.cos(A) - q * Math.sin(A), Z = Y0 * Math.sin(A) + q * Math.cos(A), d = 1700 / (1700 - Z * s), sx = (X * s + x) * d, sy = (Y * s + y) * d;
        l = Math.min(l, sx); rr = Math.max(rr, sx); tt = Math.min(tt, sy); bb = Math.max(bb, sy);
      }
      s *= Math.min((z.r - z.l) / (rr - l), (z.b - z.t) / (bb - tt)); x += (z.l + z.r) / 2 - w / 2 - (l + rr) / 2; y += (z.t + z.b) / 2 - h / 2 - (tt + bb) / 2;
    }
    pose = { t, r, g, s: s * .97, x, y };
  };
  stack.style.visibility = 'hidden'; // until the first frame has put it in its place
  resized = fit; addEventListener('resize', resize, listen); resize();

  // Thin lines from each sheet to its name, as in an assembly drawing.
  const lines = [...root.querySelectorAll<SVGPathElement>('.leaders path')], names = [...root.querySelectorAll<HTMLElement>('.pick li')], pins = layers.map((l) => l.querySelector<HTMLElement>('.pin')!);
  const leaders = () => { if (mode !== 'open') return; pins.forEach((pin, n) => { const a = pin.getBoundingClientRect(), b = names[names.length - 1 - n]!.getBoundingClientRect(), y = b.top + b.height / 2, x1 = b.left - 12; lines[n]!.setAttribute('d', `M${a.left.toFixed(1)} ${a.top.toFixed(1)}L${(x1 - 26).toFixed(1)} ${y.toFixed(1)}H${x1.toFixed(1)}`); lines[n]!.classList.toggle('on', n === hot); }); };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const real = Math.min(.25, (now - last) / 1000 || .016), dt = Math.min(.032, real); last = now;
    const goal = clamp((scrollY - track.offsetTop) / (track.offsetHeight - h)); p = p < 0 || still ? goal : p + (goal - p) * (1 - Math.exp(-real * 8)); if (Math.abs(goal - p) < 1e-5) p = goal;
    for (const a of ['x', 'y'] as const) { const v = a === 'x' ? 'vx' : 'vy'; eye[v] += ((aim[a] - eye[a]) * 46 - eye[v] * 12) * dt; eye[a] += eye[v] * dt; }
    const x = eye.x, y = eye.y, intro = still ? 1 : settle((now - born - 700) / 1700);

    const fly = between(p, START * .35, START * 1.5) * (1 - between(p, END - .05, END + .05)), flat = between(p, END - .02, END + .08);
    const along = clamp((p - START) / (END - START)) * CHAPTERS.length, i = Math.min(CHAPTERS.length - 1, Math.floor(along)), f = i + (i < CHAPTERS.length - 1 ? ease((along - i - .62) / .38) : 0);
    const next = p < START * .8 ? -1 : p > END ? CHAPTERS.length : Math.min(CHAPTERS.length - 1, Math.round(f));
    if (next !== chapter) { if (chapter > -2) click(.7 + next * .12); chapter = next; panel = 0; on.chapter(next); stage.dataset.at = next < 0 ? 'open' : next < CHAPTERS.length ? 'fly' : 'done'; mode = next < 0 ? 'open' : next < CHAPTERS.length ? 'fly' : 'done'; }
    const done = p > END + .045; if (done !== landed) { landed = done; on.landed(done); }
    if (night !== p > END + .015) turnTo(p > END + .015);

    // Three places for the page: open in its own part of the window, in flight beside the text, and laid down flat.
    const focus = 4 - f, lean = still ? 0 : Math.sin(f * 1.7 + .6);
    if (tall && !panel) panel = root.querySelector<HTMLElement>('.chapter.on')?.offsetHeight ?? 390;
    const zone = room();
    const zw = zone.r - zone.l, zh = zone.b - zone.t, zx = (zone.l + zone.r) / 2 - w / 2, zy = (zone.t + zone.b) / 2 - h / 2;
    const spots = tall ? AIM.tall : AIM.wide, j = Math.min(CHAPTERS.length - 1, i + 1), near = tall ? .9 : .82, ax = lerp(spots[i]![0], spots[j]![0], f - i) * fly * near, ay = lerp(spots[i]![1], spots[j]![1], f - i) * fly * near;
    const o = pose;
    const g = tall ? { t: 14, r: 0, g: 560, s: Math.min(w / 490, (h - panel - 60) / 560), x: 0, y: -(panel - 20) / 2 } : { t: 18, r: 0, g: 720, s: .84 * Math.min(w / 1440, h / 860), x: w * .19, y: 8 };
    const endBottom = tall ? zone.b + 96 : zone.b - 6, endTop = tall ? 126 : 84, es = Math.min((tall ? w - 48 : w - 340) / size[0], (endBottom - endTop) / size[1]), e = { s: es, x: tall ? 0 : 130, y: (endTop + endBottom) / 2 - h / 2 };
    const amount = intro * (1 - flat), mix = (p: number, q: number) => lerp(p, q, fly), rest = flat > .01 ? e : { s: Math.min(zw / size[0], zh / size[1]) * .96, x: zx, y: zy };
    tilt = mix(o.t, still ? 0 : g.t) * amount - y * mix(8, 5) * (1 - flat * .6); scale = lerp(rest.s, mix(o.s, g.s), amount);
    const turn = mix(o.r, lean * 9) * amount - x * mix(10, 2) * amount, yaw = x * lerp(mix(5, 9), 5, flat), gap = mix(o.g, g.g) * amount;
    const px = lerp(rest.x, mix(o.x, g.x - ax * g.s), amount), py = lerp(rest.y, mix(o.y, g.y - ay * g.s), amount);
    stack.style.visibility = '';
    if (mode === 'open') back.style.transform = `translate3d(${(-x * 16).toFixed(1)}px,${(-y * 10).toFixed(1)}px,0)`;
    stack.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) scale(${scale.toFixed(4)}) rotateX(${tilt.toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg) rotateZ(${turn.toFixed(3)}deg)`;
    const opened = clamp(gap / 70); stack.style.setProperty('--open', opened.toFixed(3)); stack.style.setProperty('--drop', `${(-gap + 2).toFixed(1)}px`); stack.style.setProperty('--shade', (opened * (1 - fly)).toFixed(3));
    layers.forEach((el, n) => {
      const q = pull[n]!; if (mode !== 'open') q.goal = 0; const want = q.goal + (chosen === n && n && mode === 'open' ? 64 : 0);
      if (still) q.at = want; else { q.v += ((want - q.at) * 210 - q.v * 21) * dt; q.at += q.v * dt; }
      // In flight the camera sinks from the top layer to the ground. What it has passed comes towards you and leaves.
      const z = lerp((n - 2) * gap, (n - focus) * gap, fly) + q.at, passed = clamp((n - focus - .12) / .5) * fly, ahead = clamp((focus - n) / 1.4) * fly * (n ? 1 : .35);
      el.style.transform = `translate3d(0,0,${z.toFixed(1)}px)`; el.style.opacity = ((1 - passed) * (1 - ahead * .86)).toFixed(3); el.style.visibility = passed > .98 ? 'hidden' : 'visible';
      el.classList.toggle('hot', n === hot && mode === 'open'); el.classList.toggle('cool', n !== hot && named && chosen !== null && mode === 'open');
    });
    const enter = still ? 0 : (1 - settle((now - born) / 1500)) * 300, leave = between(p, .02, START * 1.25) * (1 - between(p, END - .02, END + .1));
    rows.forEach((s) => { const n = +s.dataset.slat!, v = [1, -.6, .35][n]!; s.style.transform = `translateX(${(v * (x * 5 + enter + shear * 62) + [1, -1, 1][n]! * leave * 1050).toFixed(2)}px)`; });
    shearV += ((shearGoal - shear) * 120 - shearV * 10) * dt; shear += shearV * dt;
    if (!tall) leaders();
  };
  const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); if (e!.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(tick); } }); seen.observe(root);
  return {
    stop() { off.abort(); seen.disconnect(); cancelAnimationFrame(frame); clearTimeout(rest); stack.replaceChildren(); },
    lift(n) { chosen = n; named = n !== null; if (n !== null) choose(n); },
    set(id, v) { values[id] = { ...values[id], ...v }; const at = pieces.find(({ n, k }) => LAYERS[n]!.pieces[k]!.id === id)!; mount(withValues(get(id), values[id]!), at.body); if (Object.keys(v)[0]!.startsWith('--')) at.body.firstElementChild!.setAttribute('style', Object.entries(v).map(([k, x]) => `${k}:${x}`).join(';')); },
    page: () => composed(get, values),
  };
}
export const first = (id: string) => defaults(get(id));
