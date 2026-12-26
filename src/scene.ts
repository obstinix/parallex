/** The opening: one finished page as five solid plates. Turn it, fan it, open a plate and use what is on it, or push it back together. */
import { defaults, parse, withValues, type Component, type Values } from './core.ts';
import { wordmark } from './mark.ts';
import { clamp, ease, lerp, mount, settle } from './mount.ts';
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

export interface Scene { stop(): void; open(layer: number | null): void; hover(layer: number | null): void; spread(v: number): void; straighten(): void; set(id: string, values: Values): void; page(): string }
export interface Told { open(layer: number | null): void; whole(is: boolean): void; turned(): void }
/** The plates stand one behind the other. This is how far apart, in the page's own pixels, and how the row is seen at rest. */
const REST = { wide: { yaw: 41, pitch: -8, gap: 700 }, tall: { yaw: 47, pitch: -10, gap: 236 } } as const, LENS = 2800, RAD = Math.PI / 180;

export function scene(root: HTMLElement, tell: Told): Scene {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T & HTMLElement>(s)!, off = new AbortController(), listen = { signal: off.signal };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, stack = $('.stack'), stage = $('.stage'), view = $('.view'), values: Record<string, Values> = {};
  if (!document.getElementById('css-frame')) { const s = document.createElement('style'); s.id = 'css-frame'; s.textContent = FRAME.replace(/^(\.px)/gm, '.stack $1'); document.head.append(s); }

  // The phone gets its own portrait page. It is not the desktop one made small.
  const upright = matchMedia('(max-width: 759px), (max-width: 1100px) and (orientation: portrait)');
  let tall = upright.matches, size: readonly [number, number] = tall ? NARROW : WIDE;
  const slats = () => { $('.word').innerHTML = wordmark(tall ? ['PARA', 'LLEX'] : ['PARALLEX']); }; slats();

  const pieces: { el: HTMLElement; body: HTMLElement; n: number; k: number }[] = [];
  const layers = LAYERS.map((l, n) => {
    const el = document.createElement('div'); el.className = 'layer'; el.dataset.n = String(n);
    el.innerHTML = `<i class="floor"></i><i class="side left"></i><i class="side top"></i><i class="side right"></i><i class="plate"></i><b class="tag">${l.name}</b>`;
    l.pieces.forEach((p, k) => {
      const box = document.createElement('div'), body = document.createElement('div');
      box.className = `piece at-${p.id}${p.white ? ' white' : ''}${p.sheet ? ' sheet' : ''}`; body.className = 'body'; box.append(body); el.append(box); pieces.push({ el: box, body, n, k });
    });
    el.insertAdjacentHTML('beforeend', '<i class="shade"></i><i class="rim"></i>'); stack.append(el);
    // Every plate moves on springs: how far it is lifted, how far it is pushed along the row, and how far it is opened.
    return { el, lift: 0, vl: 0, push: 0, vp: 0, open: 0, vo: 0 };
  });
  for (const { body, n, k } of pieces) mount(get(LAYERS[n]!.pieces[k]!.id), body);
  let night = false;
  const arrange = () => {
    size = tall ? NARROW : WIDE; stack.classList.toggle('tall', tall); stack.classList.toggle('night', night); Object.assign(stack.style, { width: `${size[0]}px`, height: `${size[1]}px`, margin: `${-size[1] / 2}px 0 0 ${-size[0] / 2}px` });
    for (const { el, body, n, k } of pieces) { const p = LAYERS[n]!.pieces[k]!; if (p.sheet) continue; const [x, y, zoom = 1] = (tall ? p.tall : p.wide)[night ? 1 : 0]; el.style.left = `${x}px`; el.style.top = `${y}px`; body.style.zoom = String(zoom); }
  };
  const turnTo = (dark: boolean) => { night = dark; arrange(); mount(withValues(get('paper-relief'), values['paper-relief'] ?? {}), pieces[0]!.body); };

  // --- Rooms. Everything is measured, so the row, the opened plate and the finished page always fit their place.
  interface Pose { s: number; x: number; y: number }
  let w = 0, h = 0, pose: Pose = { s: 1, x: 0, y: 0 }, flat = pose, near = pose, rest: { yaw: number; pitch: number; gap: number } = REST.wide;
  const room = () => { const info = $('.info').getBoundingClientRect(), top = stage.getBoundingClientRect().top; return { l: tall ? 14 : 40, r: w - (tall ? 14 : 40), t: tall ? 68 : 74, b: info.top - top - (tall ? 12 : 16) }; };
  const inside = (l: number, r: number, t: number, b: number): Pose => { const s = Math.min((r - l) / size[0], (b - t) / size[1]); return { s, x: (l + r - w) / 2, y: (t + b - h) / 2 }; };
  /** The largest size at which every corner of every plate, seen in perspective, stays inside the room. */
  const fit = () => {
    w = innerWidth; h = stage.clientHeight; const t = upright.matches; if (t !== tall || !stack.style.width) { tall = t; slats(); arrange(); rows = [...root.querySelectorAll<SVGGElement>('.word [data-slat]')]; }
    rest = tall ? REST.tall : REST.wide; const z = room(), A = rest.pitch * RAD, B = rest.yaw * RAD, tag = tall ? 0 : 60; let s = .3, x = 0, y = 0;
    for (let k = 0; k < 16; k++) {
      let l = 1e9, r = -1e9, top = 1e9, bottom = -1e9;
      for (const q of [-2.14, 2.14]) for (const u of [-.5, .5]) for (const v of [-size[1] / 2 - tag, size[1] / 2]) {
        const X = u * size[0], Z0 = q * rest.gap, X1 = X * Math.cos(B) + Z0 * Math.sin(B), Z1 = -X * Math.sin(B) + Z0 * Math.cos(B), Y = v * Math.cos(A) - Z1 * Math.sin(A), Z = v * Math.sin(A) + Z1 * Math.cos(A), d = LENS / (LENS - Z * s);
        const sx = (X1 * s + x) * d, sy = (Y * s + y) * d; l = Math.min(l, sx); r = Math.max(r, sx); top = Math.min(top, sy); bottom = Math.max(bottom, sy);
      }
      s *= Math.min((z.r - z.l) / (r - l), (z.b - z.t) / (bottom - top)); x += (z.l + z.r - w) / 2 - (l + r) / 2; y += (z.t + z.b - h) / 2 - (top + bottom) / 2;
    }
    pose = { s: s * .98, x, y }; flat = inside(z.l, z.r, z.t, z.b);
    // An opened plate stands beside its panel, or above it on a phone.
    const box = $('.panel').getBoundingClientRect(), up = stage.getBoundingClientRect().top; near = tall ? inside(16, w - 16, 74, box.top - up - 14) : inside(48, box.left - 44, 96, h - 40);
  };
  let rows: SVGGElement[] = [], whole = false;

  // --- Hands. A short press opens a plate, a drag turns the row, and the pointer alone fans it.
  const orbit = { yaw: 0, pitch: 0, vy: 0, vp: 0 }, eye = { x: 0, y: 0, vx: 0, vy: 0 }, aim = { x: 0, y: 0 }; let hot: number | null = null, picked: number | null = null, held = false, home = false, apart = still ? 1 : 0, want = 1, shear = 0, shearV = 0, shearGoal = 0;
  const point = (n: number | null) => { if (n === hot) return; hot = n; if (n !== null) click(.8 + n * .08); layers.forEach((l, i) => l.el.classList.toggle('hot', i === n)); };
  const pick = (n: number | null) => { if (n === picked) return; picked = n; point(null); click(n === null ? .7 : 1.2); stage.classList.toggle('opened', n !== null); awake(); layers.forEach((l, i) => l.el.classList.toggle('picked', i === n)); tell.open(n); };
  /** Only what stands in front of you can be used: the pieces of an opened plate, or of the finished page. */
  const awake = () => pieces.forEach((x) => { x.el.inert = x.n !== picked && !whole; });
  const under = (e: PointerEvent) => { const el = (e.target as Element).closest<HTMLElement>('.layer'); return el ? +el.dataset.n! : null; };
  view.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !held && picked === null && apart > .4) point(under(e)); }, listen);
  view.addEventListener('pointerleave', () => { if (!held) point(null); }, listen);
  view.addEventListener('pointerdown', (e) => {
    if (e.button || held || picked !== null) return; const from = { x: e.clientX, y: e.clientY }, n = e.pointerType === 'mouse' && hot !== null ? hot : under(e); // what is marked is what opens
    let last = { x: e.clientX, y: e.clientY, t: e.timeStamp }, moved = false; held = true; home = false; view.setPointerCapture(e.pointerId);
    const end = new AbortController(), o = { signal: AbortSignal.any([end.signal, off.signal]) };
    view.addEventListener('pointermove', (m) => {
      if (m.pointerId !== e.pointerId) return; const dx = m.clientX - last.x, dy = m.clientY - last.y, dt = Math.max(8, m.timeStamp - last.t) / 1000; last = { x: m.clientX, y: m.clientY, t: m.timeStamp };
      if (!moved && Math.hypot(m.clientX - from.x, m.clientY - from.y) > 6) { moved = true; point(null); stage.classList.add('turning'); tell.turned(); } if (!moved) return;
      const k = 74 / Math.max(500, w) * (tall ? 1.6 : 1.5); orbit.yaw += dx * k; orbit.pitch -= dy * k * .8; orbit.vy = lerp(orbit.vy, dx * k / dt, .4); orbit.vp = lerp(orbit.vp, -dy * k * .8 / dt, .4);
    }, o);
    const drop = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; held = false; stage.classList.remove('turning'); end.abort(); if (!moved && m.type === 'pointerup' && n !== null && apart > .4) pick(n); }; view.addEventListener('pointerup', drop, o); view.addEventListener('pointercancel', drop, o);
  }, listen);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && picked !== null) pick(null); }, listen);
  addEventListener('pointermove', (e) => { if (still || e.pointerType !== 'mouse') return; aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; const b = $('.word svg').getBoundingClientRect(); shearGoal = e.clientY > b.top && e.clientY < b.bottom + 24 ? aim.x : 0; }, { ...listen, passive: true });
  addEventListener('resize', fit, listen); fit(); stack.style.visibility = 'hidden'; // until the first frame has put it in its place

  // --- Each frame.
  let frame = 0, last = 0, p = -1; awake(); const born = performance.now();
  const spring = (at: number, v: number, goal: number, dt: number, k = 170, c = 22): [number, number] => { if (still) return [goal, 0]; const nv = v + ((goal - at) * k - v * c) * dt; return [at + nv * dt, nv]; };
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick); const real = Math.min(.25, (now - last) / 1000 || .016), dt = Math.min(.03, real); last = now; const age = now - born;
    const goal = clamp((scrollY - root.offsetTop) / (root.offsetHeight - h)); p = p < 0 || still ? goal : p + (goal - p) * (1 - Math.exp(-real * 9)); const down = ease((p - .14) / .6);
    if (picked !== null && goal > .14) pick(null);
    const target = want * (1 - down) * (still || age > 650 ? 1 : 0); apart = still ? target : apart + (target - apart) * (1 - Math.exp(-real * (age < 2600 ? 3.6 : 11))); if (Math.abs(apart - target) < 5e-4) apart = target;
    const a = ease(apart), done = a < .02 && age > 1200 && goal > .5; if (done !== whole) { whole = done; stage.dataset.at = done ? 'done' : 'open'; tell.whole(done); awake(); } if (night !== (down > .9)) turnTo(down > .9);
    for (const [q, v] of [['x', 'vx'], ['y', 'vy']] as const) [eye[q], eye[v]] = spring(eye[q], eye[v], aim[q], dt, 46, 12);
    if (!held) { const f = Math.exp(-real * 3.2); orbit.yaw += orbit.vy * real; orbit.pitch += orbit.vp * real; orbit.vy *= f; orbit.vp *= f; if (still) orbit.vy = orbit.vp = 0; }
    if (home) { const f = still ? 0 : Math.exp(-real * 6); orbit.yaw *= f; orbit.pitch *= f; }
    orbit.yaw = clamp(orbit.yaw, -112, 34); orbit.pitch = clamp(orbit.pitch, -44, 40);
    const free = 1 - layers.reduce((m, l) => Math.max(m, clamp(l.open)), 0), yaw = (rest.yaw + orbit.yaw) * a + eye.x * (3.5 + 5 * (1 - a)) * free, pitch = (rest.pitch + orbit.pitch) * a - eye.y * (2.5 + 4 * (1 - a)) * free, s = lerp(flat.s, pose.s, a), x = lerp(flat.x, pose.x, a), y = lerp(flat.y, pose.y, a);
    stack.style.visibility = ''; stack.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale3d(${s.toFixed(4)},${s.toFixed(4)},${s.toFixed(4)}) rotateX(${pitch.toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg)`; stack.style.setProperty('--apart', a.toFixed(3)); stack.style.setProperty('--solid', clamp(a * 4.5).toFixed(3));
    layers.forEach((l, n) => {
      const up = hot === n && picked === null ? 1 : 0, aside = hot === null || picked !== null ? 0 : Math.sign(n - hot) * .26; // the plate under the pointer stays under it
      [l.lift, l.vl] = spring(l.lift, l.vl, up, dt); [l.push, l.vp] = spring(l.push, l.vp, aside, dt); [l.open, l.vo] = spring(l.open, l.vo, picked === n ? 1 : 0, dt, 120, 21);
      const f = l.open, gone = picked === null || picked === n ? 0 : 1, z = ((n - 2) + l.push * rest.gap / (tall ? 380 : 640)) * rest.gap * a;
      // Opening undoes the turn of the row, so the plate ends up facing you.
      l.el.style.transform = f > .001 ? `rotateY(${(-yaw * f).toFixed(3)}deg) rotateX(${(-pitch * f).toFixed(3)}deg) translate3d(${((near.x - x) / s * f).toFixed(1)}px,${((near.y - y) / s * f).toFixed(1)}px,${(z * (1 - f) + 40 * f).toFixed(1)}px) scale(${lerp(1, near.s / s, f).toFixed(4)})` : `translate3d(0,${(-l.lift * 46 * a).toFixed(1)}px,${(z + n * .6).toFixed(1)}px)`;
      const o = +(l.el.style.opacity || 1), next = still ? 1 - gone : o + (1 - gone - o) * (1 - Math.exp(-real * 12)); l.el.style.opacity = next > .995 ? '1' : next.toFixed(3); l.el.style.visibility = next < .02 ? 'hidden' : 'visible';
      l.el.style.setProperty('--f', clamp(f).toFixed(3));
    });
    const enter = still ? 0 : (1 - settle(age / 1500)) * 300; [shear, shearV] = spring(shear, shearV, shearGoal, dt, 120, 10);
    for (const r of rows) { const n = +r.dataset.slat!; r.style.transform = `translateX(${([1, -.6, .35][n]! * (eye.x * 5 + enter + shear * 24)).toFixed(2)}px)`; }
  };
  const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); if (e!.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(tick); } }); seen.observe(root);
  return {
    stop() { off.abort(); seen.disconnect(); cancelAnimationFrame(frame); stack.replaceChildren(); },
    open: pick, straighten() { orbit.vy = orbit.vp = 0; home = true; }, hover: (n) => { if (picked === null) point(n); }, spread(v) { want = v; if (v < .35) pick(null); },
    set(id, v) { values[id] = { ...values[id], ...v }; const at = pieces.find(({ n, k }) => LAYERS[n]!.pieces[k]!.id === id)!; mount(withValues(get(id), values[id]!), at.body); if (Object.keys(v)[0]!.startsWith('--')) at.body.firstElementChild!.setAttribute('style', Object.entries(v).map(([k, x]) => `${k}:${x}`).join(';')); },
    page: () => composed(get, values),
  };
}
export const first = (id: string) => defaults(get(id));
