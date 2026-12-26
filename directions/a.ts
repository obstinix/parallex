import { between, clamp, lerp, mount, readout, run, settle, still } from './shared.ts';

// --- The mark: every letter is three slats, and the three rows travel at their own speed. ---------------------------
type Slat = [number, number, number, number]; // top-left, top-right, bottom-right, bottom-left, in a letter 100 wide
const W = 100, H = 30, G = 5;
const L: Record<string, Slat[][]> = {
  P: [[[0, 82, 100, 0]], [[0, 100, 82, 0]], [[0, 42, 42, 0]]],
  A: [[[22, 78, 89, 11]], [[9, 91, 100, 0]], [[0, 38, 34, 0], [62, 100, 100, 66]]],
  R: [[[0, 82, 100, 0]], [[0, 100, 82, 0]], [[0, 42, 42, 0], [54, 88, 104, 62]]],
  L: [[[0, 42, 42, 0]], [[0, 42, 42, 0]], [[0, 88, 88, 0]]],
  E: [[[0, 94, 94, 0]], [[0, 76, 76, 0]], [[0, 94, 94, 0]]],
  X: [[[0, 40, 57, 17], [62, 102, 85, 45]], [[20, 82, 82, 20]], [[17, 57, 40, 0], [45, 85, 102, 62]]],
};
const WIDTH: Record<string, number> = { P: 100, A: 100, R: 104, L: 88, E: 94, X: 102 };
// P, A and R open where the first two slats meet. Without that small window a P is read as an F.
const WINDOW: Record<string, [number, number]> = { P: [40, 66], R: [40, 66], A: [40, 60] };
function row(text: string, r: number, y: number) {
  let x = 0, d = '';
  for (const ch of text) { for (const [a, b, c, e] of L[ch]![r]!) d += `M${x + a} ${y}H${x + b}L${x + c} ${y + H}H${x + e}z`; const o = WINDOW[ch]; if (o && r < 2) d += `M${x + o[0]} ${y + (r ? 0 : H - 8)}H${x + o[1]}v8H${x + o[0]}z`; x += WIDTH[ch]! + 9; }
  return { d, w: x - 9 };
}
const narrow = innerWidth < 700, lines = narrow ? ['PARA', 'LLEX'] : ['PARALLEX'];
const full = Math.max(...lines.map((l) => row(l, 0, 0).w)), tall = lines.length * (3 * H + 2 * G) + (lines.length - 1) * 14;
const bands = lines.flatMap((l, n) => [0, 1, 2].map((r) => row(l, r, n * (3 * H + 2 * G + 14) + r * (H + G)).d));
const draw = (pick: (i: number) => boolean) => `<svg viewBox="0 0 ${full} ${tall}">${bands.map((d, i) => pick(i) ? `<g data-row="${i}"><path fill-rule="evenodd" d="${d}"/></g>` : '').join('')}</svg>`;
const last = bands.length - 1;
document.querySelector('.word.back')!.innerHTML = draw((i) => i < last);
document.querySelector('.word.front')!.innerHTML = draw((i) => i === last);
document.querySelector('.mark')!.innerHTML = [0, 1, 2].map((r) => `<path d="${L.X![r]!.map(([a, b, c, e]) => `M${a * .47} ${r * 16.5}H${b * .47}L${c * .47} ${r * 16.5 + 14}H${e * .47}z`).join('')}"/>`).join('');
const rows = [...document.querySelectorAll<SVGGElement>('.word g')].sort((a, b) => +a.dataset.row! - +b.dataset.row!);

// --- One finished page, in five real layers. ----------------------------------------------------------------------
interface Item { id: string; at: [number, number]; then: [number, number]; solid?: boolean; white?: boolean; sheet?: boolean }
const LAYERS: { name: string; items: Item[] }[] = [
  { name: 'Background', items: [{ id: 'contour-map', at: [0, 0], then: [0, 0], sheet: true }] },
  { name: 'Cards', items: [{ id: 'tilt-card', at: [752, 236], then: [48, 48], solid: true }, { id: 'event-ticket', at: [58, 396], then: [552, 384], solid: true, white: true }] },
  { name: 'Type', items: [{ id: 'weight-wave', at: [48, 44], then: [400, 64] }] },
  { name: 'Buttons', items: [{ id: 'magnetic-button', at: [530, 226], then: [396, 214] }, { id: 'number-stepper', at: [58, 262], then: [820, 262] }] },
  { name: 'Motion', items: [{ id: 'endless-band', at: [0, 612], then: [0, 612] }] },
];
const stack = document.querySelector<HTMLElement>('.stack')!, show = readout(document.querySelector('.read')!);
const pull = LAYERS.map(() => ({ now: 0, aim: 0 }));
let hot = 1;
const layers = LAYERS.map((l, n) => {
  const el = document.createElement('div'); el.className = 'layer'; el.innerHTML = `<i class="crop"></i><span class="tag">${l.name}</span>`;
  for (const item of l.items) {
    const box = document.createElement('div'); box.className = `item${item.solid ? ' solid' : ''}${item.white ? ' white' : ''}${item.sheet ? ' sheet fit' : ''}`;
    if (!item.sheet) { box.style.left = `${item.at[0]}px`; box.style.top = `${item.at[1]}px`; }
    const body = document.createElement('div'); body.className = `body${item.sheet ? ' fit' : ''}`; box.append(body); el.append(box);
    queueMicrotask(() => mount(item.id, body));
    box.onpointerenter = () => { hot = n; show(item.id); };
    box.onpointerdown = (e) => {
      if (!open) return; const y = e.clientY, from = pull[n]!.aim; hot = n; show(item.id);
      const move = (m: PointerEvent) => { pull[n]!.aim = clamp(from + (y - m.clientY) * 1.4, -160, 420); };
      const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    };
  }
  stack.append(el); return el;
});
show('tilt-card');
const say = document.querySelector<HTMLElement>('.say')!;
let said = '', open = false, turned = false;

// Camera: tilt, turn, size and the gap between sheets at points along the scroll.
const KEYS = [[0, 56, -40, .72, 128, 0, -120], [.24, 61, -56, .92, 215, 60, -70], [.44, 47, -14, 1.3, 270, -30, 60], [.62, 52, 32, .95, 210, -30, -60], [.8, 0, 0, .74, 0, 0, -96], [1, 0, 0, .74, 0, 0, -96]] as const;
run(document.querySelector('.track')!, ({ x, y, p, now, w, h }) => {
  let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1]![0]) i++;
  const a = KEYS[i]!, b = KEYS[i + 1]!, t = between(p, a[0], b[0]), k = (n: number) => lerp(a[n]!, b[n]!, t);
  const intro = still ? 1 : settle((now - 900) / 1900), fit = narrow ? w / 860 : Math.min(w / 1440, h / 860);
  const gap = k(4) * intro, tilt = k(1) * intro, turn = k(2) * intro, size = lerp(.74, k(3), intro) * fit;
  open = gap > 20; stack.classList.toggle('exploded', open);
  stack.style.setProperty('--gap', gap.toFixed(1)); stack.style.setProperty('--open', clamp(gap / 80).toFixed(3));
  stack.style.transform = `translate3d(${k(5) * fit}px,${lerp(-96, k(6), intro) * fit - (narrow ? 10 : 0)}px,0) scale(${size}) rotateX(${tilt - y * 7}deg) rotateY(${x * (open ? 5 : 9)}deg) rotateZ(${turn - x * 9 * clamp(gap / 80)}deg)`;
  layers.forEach((el, n) => {
    const q = pull[n]!; if (!open) q.aim = 0; q.now += (q.aim - q.now) * .16;
    el.style.transform = `translateZ(${((n - 2) * gap + q.now).toFixed(1)}px)`; el.classList.toggle('hot', n === hot);
  });
  document.querySelector('.stage')!.classList.toggle('busy', p > .1 && p < .76); const words = p < .5 ? 'Interfaces are stacks.<br>Take this one apart.' : 'Same five layers.<br>A different page.'; if (words !== said) say.innerHTML = said = words;
  const flip = p > .71;
  if (flip !== turned) { turned = flip; stack.classList.toggle('night', flip); LAYERS.forEach((l, n) => l.items.forEach((item, m) => { if (item.sheet) { mount(item.id, layers[n]!.querySelectorAll<HTMLElement>('.body')[m]!); return; } const s = layers[n]!.querySelectorAll<HTMLElement>('.item')[m]!.style, at = flip ? item.then : item.at; s.left = `${at[0]}px`; s.top = `${at[1]}px`; })); }
  const drift = lerp(260, 0, still ? 1 : settle(now / 1500));
  rows.forEach((g, n) => { const v = [1, -.55, .3][n % 3]!; g.style.transform = `translateX(${(v * (x * 9 + drift + Math.sin(clamp(p / .8) * Math.PI) * 74)).toFixed(2)}px)`; });
});
