import { useEffect, useRef, useState } from 'preact/hooks';
import { ENTRIES } from './site';
import { Copy, Link, Tile } from './ui';
import { symbol } from './mark';
import { LAYERS } from './page';
import { CHAPTERS, first, get, optionOf, scene, type Scene } from './scene';
import { DEFAULT_LOOK, page, withValues } from './core';

const MAIN = ['paper-relief', 'event-ticket', 'weight-wave', 'magnetic-button', 'endless-band'];
/** One line of real code, with the value you can change picked out. */
function Line({ code, option, value }: { code: string; option: string; value: string }) {
  const m = code.match(new RegExp(`^([\\s\\S]*?${option}(?::|="))([^";]+)([\\s\\S]*)$`));
  return m ? <span class="live">{m[1]}<mark>{value}</mark>{m[3]}</span> : <span>{code}</span>;
}

export function Home() {
  const root = useRef<HTMLElement>(null), play = useRef<Scene | null>(null);
  const [hot, setHot] = useState(1), [chapter, setChapter] = useState(-1), [landed, setLanded] = useState(false);
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(CHAPTERS.map((c) => { const o = optionOf(c.id, c.code[0]!); return [c.id, first(c.id)[o.key]!]; })));
  useEffect(() => { const s = scene(root.current!, { layer: setHot, chapter: setChapter, landed: setLanded }); play.current = s;
    // Over the scene the menu floats. Past it, on black and white, it needs its own ground.
    const over = new IntersectionObserver(([e]) => { document.documentElement.toggleAttribute('data-over', e!.isIntersecting); }, { rootMargin: '0px 0px -99% 0px' }); over.observe(root.current!);
    return () => { s.stop(); over.disconnect(); }; }, []);
  const now = get(MAIN[hot]!), best = ['record-crate', 'halftone', 'poster-wall'].map((id) => ENTRIES.find((e) => e.id === id)!);
  return <main id="main" tabIndex={-1} class="home">
    <section class="track" ref={root} aria-label="A page, taken apart">
      <div class="stage" data-at="open">
        <div class="word back" /><div class="view"><div class="stack" /></div><div class="word front" />
        <h1 class="sr">Parallex</h1>
        <div class="say open"><p>Every interface is a stack.<br />Take this one apart.</p></div>
        <div class="pick open">
          <ul aria-label="Layers of this page">{LAYERS.map((l, n) => <li key={l.name}><button aria-pressed={hot === n} onPointerEnter={(e) => e.pointerType === 'mouse' && play.current?.lift(n)} onPointerLeave={() => play.current?.lift(null)} onFocus={() => { setHot(n); play.current?.lift(n); }} onBlur={() => play.current?.lift(null)} onClick={() => play.current?.lift(n)}>{l.name}</button></li>).reverse()}</ul>
          <div class="take"><p><b>{now.name}</b><code>{now.category}/{now.id}.html</code></p><Copy text={() => page(now, DEFAULT_LOOK)} what="code" /></div>
        </div>
        {CHAPTERS.map((c, n) => { const o = optionOf(c.id, c.code[0]!), v = values[c.id]!; return <article key={c.id} class={`chapter${chapter === n ? ' on' : ''}`} inert={chapter !== n}>
          <h2 style={{ '--n': c.title.length }}>{c.title}</h2><p>{c.text}</p>
          <label class="slider"><span>{o.label}<b>{v}</b></span><input type="range" min={o.min} max={o.max} step={o.step} value={parseFloat(v)} aria-valuetext={v} onInput={(e) => { const next = e.currentTarget.value + (o.unit ?? ''); setValues({ ...values, [c.id]: next }); play.current!.set(c.id, { [o.key]: next }); }} /></label>
          <pre><code>{c.code.map((l) => <Line key={l} code={l} option={o.key} value={v} />)}</code></pre>
          <div class="row"><Copy text={() => page(withValues(get(c.id), { [o.key]: v }), DEFAULT_LOOK)} what="code" /><Link to={`/c/${c.id}/`} class="more">Open {get(c.id).name}</Link></div></article>; })}
        <div class={`end${landed ? ' on' : ''}`} inert={!landed}><p>Same five layers. A different page.</p><Copy text={() => play.current!.page()} what="this page" /><small>One file, no dependencies. The typefaces are named, not included.</small></div>
      </div>
    </section>
    <section class="best"><h2>Start with<br />these three</h2><ul class="trio">{best.map((e, n) => <Tile key={e.id} entry={e} n={n} fixed />)}</ul></section>
    <section class="way"><h2>Take it,<br />change it,<br />own it</h2>
      <dl><div><dt>Take it</dt><dd>Every piece is one file of HTML, CSS and JavaScript. Copy it and it runs. There is nothing to install.</dd></div>
        <div><dt>Change it</dt><dd>Move a control and watch the line of code it changes. What you copy is exactly what you see.</dd></div>
        <div><dt>Hand it over</dt><dd>Each piece comes with a prompt for Claude Code, Codex, Gemini CLI, Antigravity and Cursor, so your tool can rebuild it in your project.</dd></div></dl></section>
    <section class="door"><Link to="/library/"><span dangerouslySetInnerHTML={{ __html: symbol }} /><b>Open the library</b><i>{ENTRIES.length} components</i></Link></section>
  </main>;
}
