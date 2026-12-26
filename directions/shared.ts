/** What the three opening studies share: real library components, mounted live, and one clock for pointer and scroll. */
import { DEFAULT_LOOK, page, parse, type Component } from '../src/core.ts';

const files = import.meta.glob<string>('../library/**/*.html', { query: '?raw', import: 'default', eager: true });
const library = new Map(Object.entries(files).map(([path, source]) => { const c = parse(path, source.replaceAll('\r\n', '\n')); return [c.id, c]; }));
export const count = library.size;
export const get = (id: string): Component => library.get(id)!;

/** Puts the component's own style, markup and script into `host`. Nothing in the library file is changed. */
export function mount(id: string, host: HTMLElement) {
  const c = get(id);
  if (!document.getElementById(`css-${id}`)) { const s = document.createElement('style'); s.id = `css-${id}`; s.textContent = c.css; document.head.prepend(s); }
  host.innerHTML = c.html;
  // The script looks for its class in the whole page. Here it should only find the copy inside this host.
  const scope = new Proxy(document, { get: (d, k) => { if (k === 'querySelectorAll') return host.querySelectorAll.bind(host); const v = Reflect.get(d, k, d); return typeof v === 'function' ? v.bind(d) : v; } });
  if (c.js) new Function('document', c.js)(scope);
}

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far `v` is between a and b, eased at both ends. */
export const between = (v: number, a: number, b: number) => { const t = clamp((v - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const settle = (t: number) => 1 - (1 - clamp(t)) ** 4;

export interface Clock { x: number; y: number; p: number; now: number; w: number; h: number }
/** Pointer from -1 to 1 and scroll from 0 to 1, both with weight. Sleeps when nothing moves and when the tab is hidden. */
export function run(track: HTMLElement, frame: (c: Clock) => void) {
  const c: Clock = { x: 0, y: 0, p: 0, now: 0, w: innerWidth, h: innerHeight }, aim = { x: 0, y: 0 };
  const start = performance.now(); let last = start;
  addEventListener('pointermove', (e) => { if (still) return; aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; });
  const loop = (now: number) => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; c.w = innerWidth; c.h = innerHeight; c.now = now - start;
    const goal = clamp((scrollY - track.offsetTop) / (track.offsetHeight - innerHeight)), k = still ? 1 : 1 - Math.exp(-dt * 7), m = 1 - Math.exp(-dt * 5);
    c.p += (goal - c.p) * k; c.x += (aim.x - c.x) * m; c.y += (aim.y - c.y) * m;
    if (Math.abs(goal - c.p) < 1e-5) c.p = goal;
    frame(c); requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/** The line that names the layer you are looking at and copies its real code. */
export function readout(el: HTMLElement) {
  let id = '';
  el.innerHTML = '<b></b><code></code><button type="button">Copy code</button>';
  const [name, file, button] = el.children as unknown as [HTMLElement, HTMLElement, HTMLButtonElement];
  button.onclick = async () => { await navigator.clipboard.writeText(page(get(id), DEFAULT_LOOK)); button.textContent = 'Copied'; setTimeout(() => { button.textContent = 'Copy code'; }, 1400); };
  return (next: string) => { if (next === id) return; id = next; const c = get(id); name.textContent = c.name; file.textContent = `${c.category}/${c.id}.html`; };
}
