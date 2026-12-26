import { useEffect, useRef, useState } from 'preact/hooks';
import { faces, type Entry } from 'virtual:index';
import { page, parse, withValues, type Component, type Look, type Values } from './core';

const files = import.meta.glob<string>('../library/**/*.html', { query: '?raw', import: 'default' });
const cache = new Map<string, Promise<Component>>();
export function load(e: Entry): Promise<Component> {
  const path = `../library/${e.category}/${e.id}.html`;
  if (!cache.has(e.id)) cache.set(e.id, files[path]!().then((s) => parse(path, s.replaceAll('\r\n', '\n'))).catch((error) => { cache.delete(e.id); throw error; }));
  return cache.get(e.id)!;
}

/** Inside a preview, links and forms stay on the spot. This is not part of the copied code. */
const GUARD = `<style>${faces}</style><script>addEventListener('click',(e)=>{const a=e.target.closest?.('a[href]');if(a){e.preventDefault();const t=a.hash&&document.getElementById(a.hash.slice(1));if(t)t.scrollIntoView()}});addEventListener('submit',(e)=>e.preventDefault())</script>`;

export function Frame({ entry, look, values, title, live = false }: { entry: Entry; look: Look; values?: Values; title: string; live?: boolean }) {
  const [doc, setDoc] = useState('');
  const [failed, setFailed] = useState(0);
  useEffect(() => {
    let on = true;
    load(entry).then((c) => on && setDoc(page(values ? withValues(c, values) : c, look, GUARD)), () => on && setFailed((n) => n || 1));
    return () => { on = false; };
  }, [entry, look, values, failed > 1]);
  if (failed === 1 && !doc) return <p class="frame-note">This preview did not load. <button class="link" onClick={() => setFailed(2)}>Try again</button></p>;
  return <iframe title={title} srcdoc={doc} {...(live ? {} : { tabIndex: -1, 'aria-hidden': true })} />;
}

/** A small preview that exists only while it is near the screen. */
export function Thumb({ entry, look }: { entry: Entry; look: Look }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setNear(e!.isIntersecting), { rootMargin: '250px 0px' });
    const size = new ResizeObserver(([e]) => setScale(e!.contentRect.width / 640));
    seen.observe(box.current!); size.observe(box.current!);
    return () => { seen.disconnect(); size.disconnect(); };
  }, []);
  return <div ref={box} class="thumb" style={{ '--scale': scale }}>{near && <Frame entry={entry} look={look} title={entry.name} />}</div>;
}
