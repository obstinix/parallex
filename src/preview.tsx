import { useEffect, useRef, useState } from 'preact/hooks';
import { faces, type Entry } from 'virtual:index';
import { page, parse, withValues, type Component, type Look, type Values } from './core';
import { plain, STAGES } from './stages';

const files = import.meta.glob<string>('../library/*/*.html', { query: '?raw', import: 'default' });
const cache = new Map<string, Promise<Component>>();
export function load(e: Entry): Promise<Component> {
  const path = `../library/${e.category}/${e.id}.html`;
  if (!cache.has(e.id)) cache.set(e.id, files[path]!().then((s) => parse(path, s.replaceAll('\r\n', '\n'))).catch((error) => { cache.delete(e.id); throw error; }));
  return cache.get(e.id)!;
}

/** A preview on the wall is played by the page, so it may never take the focus away from the visitor. */
const QUIET = "HTMLElement.prototype.focus=()=>{};HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');this.dataset.wall=''};document.head.insertAdjacentHTML('beforeend','<style>dialog[data-wall]{position:fixed;inset:0;z-index:99;margin:auto;box-shadow:0 0 0 100vmax #0009}</style>');";

/** Inside a preview, links and forms stay on the spot. This is not part of the copied code. */
const GUARD = (live: boolean) => `<style>${faces}</style><script>${live ? '' : QUIET}addEventListener('click',(e)=>{const a=e.target.closest?.('a[href]');if(a){e.preventDefault();const t=a.hash&&document.getElementById(a.hash.slice(1));if(t)t.scrollIntoView()}});addEventListener('submit',(e)=>e.preventDefault())</script>`;

export function Frame({ entry, look, values, title, live = false, hold }: { entry: Entry; look: Look; values?: Values | undefined; title: string; live?: boolean; hold?: (f: HTMLIFrameElement | null) => void }) {
  const [doc, setDoc] = useState('');
  const [failed, setFailed] = useState(0);
  useEffect(() => {
    let on = true;
    load(entry).then((c) => on && setDoc(page(values ? withValues(c, values) : c, look, GUARD(live))), () => on && setFailed((n) => n || 1));
    return () => { on = false; };
  }, [entry, look, values, failed > 1]);
  if (failed === 1 && !doc) return <p class="frame-note">This preview did not load. <button class="link" onClick={() => setFailed(2)}>Try again</button></p>;
  return <iframe ref={hold ?? null} title={title} srcdoc={doc} {...(live ? {} : { tabIndex: -1, 'aria-hidden': true })} />;
}

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A framed, moving preview. It exists only near the screen. A slow stand-in pointer plays it until a real one arrives. */
export function Poster({ entry, n = 0 }: { entry: Entry; n?: number }) {
  const box = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement | null>(null), mine = useRef(false);
  const [near, setNear] = useState(false), [seen, setSeen] = useState(false), [fit, setFit] = useState(1);
  const stage = STAGES[entry.id] ?? plain(entry.layout, n);
  const send = (type: string, x: number, y: number) => {
    const w = frame.current?.contentWindow, d = frame.current?.contentDocument; if (!w || !d?.body) return;
    const at = [x * w.innerWidth, y * w.innerHeight] as const, target = d.elementFromPoint(...at) ?? d.body;
    target.dispatchEvent(new (w as unknown as typeof globalThis).PointerEvent(type, { bubbles: true, clientX: at[0], clientY: at[1], pointerType: 'mouse' }));
  };
  useEffect(() => {
    const a = new IntersectionObserver(([e]) => setNear(e!.isIntersecting), { rootMargin: '220px 0px' }), b = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { threshold: .35 });
    // Staged for a tile on a 1440 wide screen. A smaller or larger tile keeps the same framing.
    const wide = stage.cols * 118 - 24, high = stage.rows * 112 - 68, size = new ResizeObserver(([e]) => setFit(Math.max(stage.least ?? .4, Math.min(e!.contentRect.width / wide, Math.max(e!.contentRect.height / high, .62), 1.7))));
    a.observe(box.current!); b.observe(box.current!); size.observe(box.current!); return () => { a.disconnect(); b.disconnect(); size.disconnect(); };
  }, []);
  useEffect(() => {
    if (!seen || still || !stage.act) return;
    if (stage.act === 'wander') { let f = 0; const loop = (t: number) => { f = requestAnimationFrame(loop); if (!mine.current) send('pointermove', .5 + .3 * Math.sin(t / 1300 + n), .5 + .2 * Math.cos(t / 1700 + n)); }; f = requestAnimationFrame(loop); return () => cancelAnimationFrame(f); }
    if (stage.act === 'scroll') { let f = 0; const born = performance.now(), loop = (t: number) => { f = requestAnimationFrame(loop); const w = frame.current?.contentWindow, d = frame.current?.contentDocument?.documentElement; if (w && d) w.scrollTo(0, (d.scrollHeight - w.innerHeight) * (.5 - .5 * Math.cos((t - born) / 5200))); }; f = requestAnimationFrame(loop); return () => cancelAnimationFrame(f); }
    if (stage.act === 'open' || stage.act === 'focus') { const wait = setTimeout(() => { const d = frame.current?.contentDocument, el = d?.querySelector<HTMLElement>(stage.press!); if (stage.act === 'open') el?.click(); else for (const t of ['pointerenter', 'pointerover', 'mouseenter', 'focusin', 'focus']) el?.dispatchEvent(new (d!.defaultView as unknown as typeof globalThis).PointerEvent(t, { bubbles: true, pointerType: 'mouse' })); }, 900); return () => clearTimeout(wait); }
    let k = 0; const beat = setInterval(() => {
      const d = frame.current?.contentDocument, el = d?.querySelectorAll<HTMLElement>(stage.press!); if (!el?.length || document.hidden) return; k++;
      if (stage.act === 'hover') el[k % el.length]!.dispatchEvent(new (d!.defaultView as unknown as typeof globalThis).PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }));
      else if (stage.act === 'hold') el[0]!.dispatchEvent(new (d!.defaultView as unknown as typeof globalThis).PointerEvent(k % 2 ? 'pointerdown' : 'pointerup', { bubbles: true }));
      else if (stage.act === 'key') el[0]!.dispatchEvent(new (d!.defaultView as unknown as typeof globalThis).KeyboardEvent('keydown', { key: k % 9 ? 'ArrowRight' : 'Home', bubbles: true }));
      else el[k % el.length]!.dispatchEvent(new (d!.defaultView as unknown as typeof globalThis).PointerEvent('pointerdown', { bubbles: true })), el[k % el.length]!.dispatchEvent(new (d!.defaultView as unknown as typeof globalThis).PointerEvent('pointerup', { bubbles: true })), el[k % el.length]!.click();
    }, 1700);
    return () => clearInterval(beat);
  }, [seen]);
  const follow = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; mine.current = true; const b = box.current!.getBoundingClientRect(); send('pointermove', (e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); };
  return <div ref={box} class={`poster ${stage.look.palette.toLowerCase()}${stage.look.dark ? ' dark' : ''}`} style={{ '--zoom': stage.zoom * fit }} onPointerMove={follow} onPointerLeave={() => { mine.current = false; }}>
    {near && <Frame entry={entry} look={stage.look} title={entry.name} hold={(f) => { frame.current = f; }} />}</div>;
}
