import { between, clamp, count, lerp, mount, readout, run, settle, still } from './shared.ts';

// --- The mark: blocks as heavy as they can be, so the letters are windows. ----------------------------------------
// One rule draws them all: a letter is a solid block, opened by straight cuts from its edge. No islands, so the sheet
// would hold together in real card.
type G = (w: number, h: number, c: number) => string;
const arc = (r: number, x: number, y: number) => `A${r} ${r} 0 0 1 ${x} ${y}`;
const GLYPHS: Record<string, G> = {
  P: (w, h, c) => { const b = h * .7, r = Math.min(w * .48, b * .5), s = w * .47; return `M0 0H${w - r}${arc(r, w, r)}V${b - r}${arc(r, w - r, b)}H${s + c}V${h * .27}H${s}V${h}H0z`; },
  R: (w, h, c) => { const b = h * .6, r = Math.min(w * .44, b * .5), s = w * .47; return `M0 0H${w - r}${arc(r, w, r)}V${b - r}${arc(r, w - r * .42, b - r * .18)}L${w} ${h}H${s + c + w * .1}L${s + c} ${h * .66}V${h * .23}H${s}V${h}H0z`; },
  A: (w, h, c) => { const m = w / 2; return `M${w * .19} 0H${w * .81}L${w} ${h}H${m + c * 1.05}L${m + c * .28} ${h * .27}H${m - c * .28}L${m - c * 1.05} ${h}H0z`; },
  L: (w, h) => `M0 0H${w * .58}V${h * .62}H${w}V${h}H0z`,
  E: (w, h, c) => `M0 0H${w}V${h * .3}H${w * .5}V${h * .3 + c}H${w * .94}V${h * .7 - c}H${w * .5}V${h * .7}H${w}V${h}H0z`,
  X: (w, h) => `M0 0H${w * .37}L${w * .5} ${h * .27}L${w * .63} 0H${w}L${w * .79} ${h * .5}L${w} ${h}H${w * .63}L${w * .5} ${h * .73}L${w * .37} ${h}H0L${w * .21} ${h * .5}z`,
};
const canvas = document.querySelector<HTMLCanvasElement>('.cut')!, ctx = canvas.getContext('2d')!;
let word = new Path2D(), door = { x: 0, y: 0 }, W = 0, H = 0;
function layout() {
  W = innerWidth; H = canvas.clientHeight; const d = Math.min(2, devicePixelRatio); canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  const small = W < 700, lines = small ? ['PA', 'RA', 'LL', 'EX'] : ['PARA', 'LLEX'], side = small ? 16 : 24, bar = 56, gap = small ? 9 : 14;
  const w = (W - side * 2 - gap * (lines[0]!.length - 1)) / lines[0]!.length, h = (H - bar * 2 - gap * (lines.length - 1)) / lines.length;
  word = new Path2D();
  lines.forEach((line, r) => [...line].forEach((ch, i) => {
    const x = side + i * (w + gap) - W / 2, y = bar + r * (h + gap) - H / 2;
    word.addPath(new Path2D(GLYPHS[ch]!(w, h, Math.min(w, h) * .085)), new DOMMatrix().translate(x, y));
    if (line === 'LLEX' ? i === 1 : line === 'LL' && i === 0) door = { x: x + w * .3, y: y + h * .5 };
  }));
}
layout(); addEventListener('resize', layout);
{ const m = document.querySelector<HTMLCanvasElement>('.home canvas')!.getContext('2d')!; ['#ff4b12', '#1c0501'].forEach((c, i) => { m.fillStyle = c; m.setTransform(1, 0, 0, 1, i * 11, i * 11); m.fill(new Path2D(GLYPHS.X!(60, 60, 6))); }); }

// --- What is behind the sheet. x, y are the centre, in a scene 1440 by 900. z is the distance behind the sheet. -----
interface Thing { id: string; w: number; h: number; x: number; y: number; z: number; s: number; to: [x: number, y: number, s: number]; phone: [x: number, y: number, s: number]; cls?: string; full?: boolean }
const THINGS: Thing[] = [
  { id: 'rolling-lines', w: 1600, h: 1000, x: 0, y: 0, z: 3400, s: 3.4, to: [0, 0, 1], phone: [0, 0, 1], full: true },
  { id: 'globe', w: 640, h: 640, x: 330, y: -240, z: 1450, s: 2, to: [420, -90, .86], phone: [90, -150, .5], cls: 'white' },
  { id: 'weight-wave', w: 1180, h: 300, x: 60, y: 520, z: 1180, s: 1.5, to: [-160, -210, .86], phone: [0, -230, .34] },
  { id: 'tilt-card', w: 310, h: 400, x: -500, y: -190, z: 560, s: 1.5, to: [-500, 130, .9], phone: [-60, 0, .62] },
  { id: 'event-ticket', w: 560, h: 190, x: 420, y: 235, z: 380, s: 1.25, to: [30, 215, .95], phone: [0, 230, .6], cls: 'pale' },
  { id: 'magnetic-button', w: 190, h: 190, x: -250, y: 215, z: 250, s: 1.2, to: [500, 190, .95], phone: [115, 70, .6] },
];
const deep = document.querySelector<HTMLElement>('.deep')!, show = readout(document.querySelector('.read')!);
document.querySelector('.say')!.textContent = `${count} interface components, all live, all yours to copy`;
const nodes = THINGS.map((t) => { const el = document.createElement('div'); el.className = `item ${t.cls ?? ''} ${t.full ? 'full fit' : ''}`; el.style.width = `${t.w}px`; el.style.height = `${t.h}px`; deep.append(el); mount(t.id, el); el.onpointerenter = () => show(t.id); return el; });
show('rolling-lines');

const D = 1000, SHEETS = [['#ffffff', 0], ['#ffc4ad', 34], ['#ff8a5c', 74], ['#ff4b12', 120], ['#a82504', 172]] as const, END = 2350;
const stage = document.querySelector<HTMLElement>('.stage')!;
run(document.querySelector('.track')!, ({ x, y, p, now }) => {
  const small = W < 700, unit = small ? H / 900 * .62 : Math.max(W / 1440, H / 900), intro = still ? 1 : settle((now - 250) / 2200);
  const go = clamp((p - .015) / .56), z = (go * go * (1.9 - .9 * go)) * END, aim = between(p, 0, .26), leave = between(p, .3, .6);
  const sway = lerp(small ? 40 : 96, 24, between(p, .5, .7)), cx = door.x * aim * (1 - leave), cy = door.y * aim * (1 - leave);
  // The front sheet is the window frame, so it stays put. Everything behind it slides against the pointer.
  const place = (depth: number) => { const dist = D + depth - z, s = D / Math.max(dist, 1), slide = depth / D * s; return { dist, s, x: W / 2 - cx * s - x * sway * slide * 2.2, y: H / 2 - cy * s - y * sway * .7 * slide * 2.2 }; };
  THINGS.forEach((t, i) => {
    const el = nodes[i]!, at = place(t.z), near = at.dist > 110, flat = small ? 1 : Math.min(W / 1440, H / 900), [fx, fy, fs] = small ? t.phone : t.to;
    const k = t.full ? between(p, .46, .74) : settle((p - .5 - i * .03) / .2), cover = Math.max(W / t.w, H / t.h) * 1.1;
    // A layer that has gone past the camera comes back from the side it left by.
    const out = [Math.sign(t.x || 1) * W * 1.7, Math.sign(t.y || 1) * H * .9, 3.2] as const;
    const X = near ? at.x + t.x * unit * at.s : W / 2 + out[0], Y = near ? at.y + t.y * unit * at.s : H / 2 + out[1], S = near ? at.s * t.s * unit : out[2] * unit;
    const s = t.full ? Math.max(cover, lerp(S, cover, k)) : lerp(S, fs * flat, k), drift = t.full ? 4 : 8 + i * 5;
    const X2 = lerp(X, W / 2 + fx * flat - x * drift, k), Y2 = lerp(Y, H / 2 + fy * flat - y * drift * .7, k);
    el.style.visibility = near || k > .001 ? 'visible' : 'hidden'; el.style.zIndex = String(i);
    el.style.transform = `translate(${(X2 - t.w * s / 2).toFixed(1)}px,${(Y2 - t.h * s / 2).toFixed(1)}px) scale(${s.toFixed(4)})`;
  });
  ctx.clearRect(0, 0, W, H);
  for (let i = SHEETS.length - 1; i >= 0; i--) {
    const [colour, depth] = SHEETS[i]!, at = place(depth * intro * (small ? .7 : 1)); if (at.dist < 30) continue;
    const sheet = new Path2D(); sheet.rect(-9 * W, -9 * H, 18 * W, 18 * H); sheet.addPath(word);
    ctx.save(); ctx.translate(at.x, at.y); ctx.scale(at.s, at.s); ctx.fillStyle = colour; ctx.fill(sheet, 'evenodd'); ctx.restore();
  }
  stage.classList.toggle('in', z > 700);
});
