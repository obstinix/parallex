import { useEffect, useRef, useState } from 'preact/hooks';
import { DEFAULT_LOOK, page, withValues } from './core';
import { Bench, Index, Looks, Wall } from './floors';
import { LAYERS } from './page';
import { CHAPTERS, first, get, optionOf, scene, type Scene } from './scene';
import { ENTRIES } from './site';
import { Copy, Link } from './ui';

/** One line of real code, with the value you can change picked out. */
export function Line({ code, option, value }: { code: string; option: string; value: string }) {
  const m = code.match(new RegExp(`^([\\s\\S]*?${option}(?::|="))([^";]+)([\\s\\S]*)$`));
  return m ? <span class="live">{m[1]}<mark>{value}</mark>{m[3]}</span> : <span>{code}</span>;
}
/** Front to back, as the plates stand. */
const ORDER = [...LAYERS.keys()].reverse(), about = (n: number) => CHAPTERS.find((c) => c.layer === n)!;

export function Home() {
  const root = useRef<HTMLElement>(null), play = useRef<Scene | null>(null), close = useRef<HTMLButtonElement>(null), tabs = useRef<HTMLDivElement>(null), byKey = useRef(false);
  const [open, setOpen] = useState<number | null>(null), [shown, setShown] = useState(3), [whole, setWhole] = useState(false), [turned, setTurned] = useState(false), [spread, setSpread] = useState(100);
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(CHAPTERS.map((c) => [c.id, first(c.id)[optionOf(c.id, c.code[0]!).key]!])));
  useEffect(() => { const s = scene(root.current!, { open: (n) => { setOpen(n); if (n !== null) setShown(n); }, whole: setWhole, turned: () => setTurned(true) }); play.current = s;
    // Over the scene the menu floats. Past it, on black and white, it needs its own ground.
    const over = new IntersectionObserver(([e]) => { document.documentElement.toggleAttribute('data-over', e!.isIntersecting); }, { rootMargin: '0px 0px -99% 0px' }); over.observe(root.current!);
    return () => { s.stop(); over.disconnect(); }; }, []);
  // Whoever opened a plate from the keyboard is taken along, and brought back.
  const was = useRef<number | null>(null);
  useEffect(() => { if (open !== null && byKey.current) setTimeout(() => close.current?.focus({ preventScroll: true }), 60); if (open === null && was.current !== null && byKey.current) { const n = was.current; setTimeout(() => tabs.current?.querySelector<HTMLElement>(`[data-n="${n}"]`)?.focus({ preventScroll: true }), 60); byKey.current = false; } was.current = open; }, [open]);
  const c = about(shown), o = optionOf(c.id, c.code[0]!), v = values[c.id]!, step = (d: number) => play.current!.open((shown + d + LAYERS.length) % LAYERS.length);
  return <main id="main" tabIndex={-1} class="home">
    <section class="track" ref={root} aria-label="A page, taken apart">
      <div class="stage" data-at="open">
        <h1 class="sr">Parallex</h1><div class="word" aria-hidden="true" />
        <article class={`panel${open !== null ? ' on' : ''}`} inert={open === null} aria-label={`${LAYERS[shown]!.name}, opened`}>
          <h2 style={{ '--n': c.title.length }}>{c.title}</h2><p>{c.text}</p>
          <label class="slider"><span>{o.label}<b>{v}</b></span><input type="range" min={o.min} max={o.max} step={o.step} value={parseFloat(v)} aria-valuetext={v} onInput={(e) => { const next = e.currentTarget.value + (o.unit ?? ''); setValues({ ...values, [c.id]: next }); play.current!.set(c.id, { [o.key]: next }); }} /></label>
          <pre><code>{c.code.map((l) => <Line key={l} code={l} option={o.key} value={v} />)}</code></pre>
          <div class="row"><Copy text={() => page(withValues(get(c.id), { [o.key]: v }), DEFAULT_LOOK)} what="code" /><Link to={`/c/${c.id}/`} class="more">Open {get(c.id).name}</Link></div>
          <div class="turns"><button ref={close} class="button plain" onClick={() => play.current!.open(null)}>Put it back</button><button class="button plain" aria-label="Layer in front" onClick={() => step(1)}>←</button><button class="button plain" aria-label="Layer behind" onClick={() => step(-1)}>→</button></div></article>
        <h2 class="sr">The page itself</h2>
        <div class="view"><div class="stack" /></div>
        <div class="info" inert={open !== null}>
          <p class="claim">{whole ? <>The same five layers.<br />Now a different page.</> : <>Every interface is a stack.<br />Take this one apart.</>}</p>
          <div class="hands" inert={whole}>
            <div class="gesture">{turned ? <button class="link" onClick={() => { play.current!.straighten(); setTurned(false); }}>Straighten the row</button> : <span>Drag to turn, press to open</span>}</div>
            <div class="names" ref={tabs} role="group" aria-label="Open a layer">{ORDER.map((n) => <button key={n} data-n={n} onPointerEnter={(e) => e.pointerType === 'mouse' && play.current?.hover(n)} onPointerLeave={() => play.current?.hover(null)} onFocus={() => play.current?.hover(n)} onBlur={() => play.current?.hover(null)} onClick={(e) => { byKey.current = !e.detail; play.current?.open(n); }}>{LAYERS[n]!.name}</button>)}</div>
            <label class="pull"><span>Together</span><input type="range" min="0" max="100" value={spread} aria-label="Pull the layers apart" onInput={(e) => { setSpread(+e.currentTarget.value); play.current?.spread(+e.currentTarget.value / 100); }} /><span>Apart</span></label></div>
          <div class="go">{whole ? <Copy text={() => play.current!.page()} what="this page" /> : <Link to="/library/" class="button">Open the library</Link>}<p>{whole ? 'One file, no dependencies.' : `${ENTRIES.length} components. Copy one file and it runs.`}</p></div>
        </div>
      </div>
    </section>
    <Wall /><Bench /><Looks /><Index />
  </main>;
}
