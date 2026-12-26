import { between, clamp, lerp, mount, readout, run, settle, still } from './shared.ts';

// --- The mark: letters laid out from loose strips of paper. Each strip lies at its own height. ---------------------
type Strip = [points: number[], height: number]; // points in a letter 100 wide and 130 tall
const B = 30;
const LETTERS: Record<string, { w: number; strips: Strip[] }> = {
  P: { w: 92, strips: [[[0, 0, B, 0, B, 130, 0, 130], 1], [[14, 0, 64, 0, 92, 24, 92, 56, 64, 80, 14, 80, 14, 54, 54, 54, 62, 48, 62, 32, 54, 26, 14, 26], 2.3]] },
  A: { w: 108, strips: [[[38, 0, 70, 0, 32, 130, 0, 130], 1], [[24, 78, 84, 78, 84, 102, 24, 102], 1.7], [[38, 0, 70, 0, 108, 130, 76, 130], 2.6]] },
  R: { w: 98, strips: [[[0, 0, B, 0, B, 130, 0, 130], 1], [[36, 62, 68, 62, 98, 130, 64, 130], 1.6], [[14, 0, 64, 0, 90, 22, 90, 54, 64, 76, 14, 76, 14, 51, 53, 51, 60, 46, 60, 31, 53, 25, 14, 25], 2.6]] },
  L: { w: 76, strips: [[[0, 0, B, 0, B, 130, 0, 130], 1], [[0, 102, 76, 102, 76, 130, 0, 130], 2.2]] },
  E: { w: 82, strips: [[[0, 0, B, 0, B, 130, 0, 130], 1], [[0, 0, 82, 0, 82, 27, 0, 27], 2.4], [[10, 52, 72, 52, 72, 77, 10, 77], 1.6], [[0, 103, 82, 103, 82, 130, 0, 130], 2.9]] },
  X: { w: 112, strips: [[[78, 0, 112, 0, 34, 130, 0, 130], 1], [[0, 0, 34, 0, 112, 130, 78, 130], 2.8]] },
};
const poly = (p: number[]) => `M${p[0]} ${p[1]}` + Array.from({ length: p.length / 2 - 1 }, (_, i) => `L${p[i * 2 + 2]} ${p[i * 2 + 3]}`).join('') + 'z';
const small = innerWidth < 700, TW = small ? 390 : 1440;
const lines = small ? ['PARA', 'LLEX'] : ['PARALLEX'], strips: { el: SVGPathElement; f: SVGPathElement; h: number }[] = [];
const word = document.querySelector<SVGSVGElement>('.word')!;
{
  const top: [number, string, number, number, number, number][] = [];
  lines.forEach((line, r) => {
    const gap = 12, full = [...line].reduce((n, c) => n + LETTERS[c]!.w + gap, -gap), k = (TW - (small ? 32 : 48)) / full, tall = small ? .92 : 1.12; let x = 0;
    [...line].forEach((c) => { for (const [pts, h] of LETTERS[c]!.strips) top.push([h, poly(pts), (small ? 16 : 24) + x * k, (small ? 74 + r * 118 : 84), k, k * tall]); x += LETTERS[c]!.w + gap; });
  });
  top.sort((a, b) => a[0] - b[0]);
  const add = (cls: string, d: string, parent: Element) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); e.setAttribute('class', cls); parent.append(e); return e; };
  for (const [h, d, x, y, k, ky] of top) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), inner = document.createElementNS('http://www.w3.org/2000/svg', 'g'); inner.setAttribute('transform', `translate(${x} ${y}) scale(${k} ${ky})`);
    const shade = document.createElementNS('http://www.w3.org/2000/svg', 'g'); shade.setAttribute('transform', `translate(${x} ${y}) scale(${k} ${ky})`);
    const el = add('s', d, shade), f = add('f', d, inner); const holdS = document.createElementNS('http://www.w3.org/2000/svg', 'g'); holdS.append(shade); g.append(holdS, inner); word.append(g);
    strips.push({ el: holdS as unknown as SVGPathElement, f, h });
  }
  document.querySelector('.mark')!.innerHTML = '<path fill="#170a3a" d="M68 0H100L32 100H0z"/><path fill="#6a4bd6" d="M8 6H40L108 106H76z"/><path fill="#fff" d="M0 0H32L100 100H68z"/>';
}

// --- The page on the table. h is how high a piece floats above it. -------------------------------------------------
interface Piece { id: string; x: number; y: number; h: number; to: [number, number]; s?: number; cls?: string; phone: [x: number, y: number, s: number] | null }
const PIECES: Piece[] = [
  { id: 'product-anatomy', x: 24, y: 430, h: 2.6, to: [560, 385], phone: [16, 330, 1], cls: 'anatomy' },
  { id: 'swatch-product', x: 1070, y: 330, h: 4.2, to: [40, 372], s: 1.08, phone: null },
  { id: 'event-ticket', x: 588, y: 712, h: 5.4, to: [548, 736], phone: [16, 628, .762], cls: 'ticket' },
  { id: 'magnetic-button', x: 884, y: 410, h: 7, to: [1236, 610], phone: [274, 512, .5], cls: 'white' },
];
const table = document.querySelector<HTMLElement>('.table')!, stage = document.querySelector<HTMLElement>('.stage')!, show = readout(document.querySelector('.read')!);
const pieces = PIECES.filter((p) => !small || p.phone).map((p) => {
  const el = document.createElement('div'); el.className = `item ${p.cls ?? ''}`; table.append(el); mount(p.id, el);
  const me = { p, el, dx: 0, dy: 0, up: 0, aim: 0 };
  el.onpointerenter = () => show(p.id);
  el.onpointerdown = (e) => {
    if ((e.target as Element).closest('button,input,[data-part]') && p.id !== 'magnetic-button') return;
    let x = e.clientX, y = e.clientY; me.aim = 5; show(p.id); const k = innerWidth / TW;
    const move = (m: PointerEvent) => { me.dx += (m.clientX - x) / k; me.dy += (m.clientY - y) / k; x = m.clientX; y = m.clientY; };
    const drop = () => { me.aim = 0; removeEventListener('pointermove', move); removeEventListener('pointerup', drop); removeEventListener('pointercancel', drop); };
    addEventListener('pointermove', move); addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  };
  return me;
});
show('product-anatomy');

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i]!, t))).join(' ')})`;
run(document.querySelector('.track')!, ({ x, y, p, now, w, h }) => {
  const k = small ? w / TW : Math.max(w / TW, 0), rise = still ? 1 : settle((now - 300) / 1800);
  table.style.transform = `translate(${-w / 2}px,${small ? 0 : Math.min(0, (h - 900 * k) / 2)}px) scale(${k})`; if (!small) table.style.left = '50%';
  // Scrolling is a day: the light goes round, the pieces lift, night falls, and they land as another page.
  const day = p * Math.PI * 1.25, lift = 1 + 2.6 * Math.sin(clamp(p / .86) * Math.PI), night = between(p, .5, .74), move = between(p, .34, .72);
  const lx = -(x * 1.1 * (1 - .0) + Math.cos(day + .9) * .9), ly = -(y * .9 - Math.sin(day + .9) * -.75), force = 6.4 * rise * lift;
  const root = document.documentElement.style;
  root.setProperty('--ground', mix([184, 164, 255], [38, 17, 98], night)); root.setProperty('--shade', mix([106, 75, 214], [15, 4, 48], night)); root.setProperty('--ink', night > .5 ? '#fff' : '#170a3a');
  root.setProperty('--lx', `${50 + x * 50}%`); root.setProperty('--ly', `${50 + y * 50}%`);
  stage.classList.toggle('dark', night > .5); (document.querySelector('.lamp') as HTMLElement).style.opacity = String(night);
  strips.forEach(({ el, h: high }) => el.setAttribute('transform', `translate(${(lx * high * force * .8).toFixed(2)} ${(ly * high * force * .8).toFixed(2)})`));
  for (const m of pieces) {
    m.up += (m.aim - m.up) * .14; const a = m.p, hh = (a.h + m.up) * force, scale = (small ? a.phone![2] : a.s ?? 1) * (1 + (lift - 1) * a.h * .008 + m.up * .008);
    const px = small ? a.phone![0] : lerp(a.x, a.to[0], move), py = small ? a.phone![1] : lerp(a.y, a.to[1], move);
    m.el.style.transform = `translate(${(px + m.dx - x * a.h * 1.4).toFixed(2)}px,${(py + m.dy - y * a.h * 1.1).toFixed(2)}px) scale(${scale.toFixed(4)})`;
    if (a.id === 'product-anatomy') { m.el.style.setProperty('--sx', `${(lx * hh).toFixed(1)}px`); m.el.style.setProperty('--sy', `${(ly * hh).toFixed(1)}px`); } else m.el.style.filter = `drop-shadow(${(lx * hh).toFixed(1)}px ${(ly * hh).toFixed(1)}px 0 var(--shade))`;
  }
});
