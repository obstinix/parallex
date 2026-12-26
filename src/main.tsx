import './style.css';
import { render } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import index, { type Entry } from 'virtual:index';
import { CORNERS, DEFAULT_LOOK, defaults, facts, MOTION, page, PALETTES, parts, prompt, TOOL_NOTES, TOOLS, TYPES, withValues, type Component, type Look, type Tool, type Values } from './core';
import { Frame, load, Thumb } from './preview';

const CATEGORIES = [...new Set(index.map((e) => e.category))].sort();
const label = (c: string) => c === 'three-d' ? '3D' : (c[0]!.toUpperCase() + c.slice(1)).replaceAll('-', ' ');

function savedLook(): Look {
  try {
    const l = { ...DEFAULT_LOOK, dark: matchMedia('(prefers-color-scheme: dark)').matches, ...JSON.parse(localStorage.getItem('parallex.look') ?? '{}') };
    if (l.palette in PALETTES && l.type in TYPES && l.corners in CORNERS && l.motion in MOTION) return l;
  } catch { /* storage is off or damaged: use the defaults */ }
  return DEFAULT_LOOK;
}

/** The site may live in a folder, such as /parallex/ on GitHub Pages. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const here = () => location.pathname.startsWith(BASE) ? location.pathname.slice(BASE.length) || '/' : location.pathname;
const go = (path: string) => { history.pushState(null, '', BASE + path); dispatchEvent(new PopStateEvent('popstate')); };
function Link({ to, children, ...rest }: { to: string; children: preact.ComponentChildren; class?: string; 'aria-current'?: 'page' | undefined }) {
  return <a href={BASE + to} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go(to); }} {...rest}>{children}</a>;
}

function LookBar({ look, set }: { look: Look; set: (l: Look) => void }) {
  const pick = (key: keyof Look, options: string[], name: string) => <label>{name}<select value={String(look[key])} onChange={(e) => set({ ...look, [key]: e.currentTarget.value })}>{options.map((o) => <option key={o}>{o}</option>)}</select></label>;
  const [open, setOpen] = useState(false);
  return <>
    <button class="look-toggle" aria-expanded={open} aria-controls="look" onClick={() => setOpen(!open)}>Look</button>
    <div id="look" class={`look${open ? ' open' : ''}`} role="group" aria-label="Look of every preview">
      <fieldset><legend>Palette</legend>{Object.entries(PALETTES).map(([name, p]) => { const t = p[look.dark ? 'dark' : 'light']; return <label key={name} class="swatch" title={name}><input type="radio" name="palette" checked={look.palette === name} onChange={() => set({ ...look, palette: name })} /><span class="sr">{name}</span><i style={{ background: `linear-gradient(90deg, ${t[5]} 50%, ${t[2]} 50%)` }} /></label>; })}</fieldset>
      <label class="tick"><input type="checkbox" checked={look.dark} onChange={(e) => set({ ...look, dark: e.currentTarget.checked })} />Dark</label>
      {pick('type', Object.keys(TYPES), 'Type')}{pick('corners', Object.keys(CORNERS), 'Corners')}{pick('motion', Object.keys(MOTION), 'Motion')}
    </div>
  </>;
}

function Copy({ text, what }: { text: string; what: string }) {
  const [state, setState] = useState('');
  useEffect(() => setState(''), [text]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setState('Copied'); } catch { setState('Select the text and copy it by hand'); } };
  return <button class="button" onClick={() => void copy()} aria-live="polite">{state || `Copy ${what}`}</button>;
}

function Tabs({ names, at, set, name }: { names: readonly string[]; at: string; set: (n: string) => void; name: string }) {
  const move = (e: KeyboardEvent) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const next = names[(names.indexOf(at) + d + names.length) % names.length]!; set(next); (e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-name="${next}"]`)?.focus(); };
  return <div class="tabs" role="tablist" aria-label={name} onKeyDown={move}>{names.map((n) => <button key={n} role="tab" data-name={n} aria-selected={n === at} tabIndex={n === at ? 0 : -1} onClick={() => set(n)}>{n}</button>)}</div>;
}

function matches(e: Entry, words: string[]) {
  const text = `${e.name} ${label(e.category)} ${e.purpose} ${e.tags.join(' ')}`.toLowerCase();
  return words.every((w) => text.includes(w));
}

function Catalogue({ look }: { look: Look }) {
  const query = new URLSearchParams(location.search);
  const [text, setText] = useState(query.get('q') ?? '');
  const [category, setCategory] = useState(CATEGORIES.includes(query.get('in') ?? '') ? query.get('in')! : '');
  const [need, setNeed] = useState(query.get('need') ?? '');
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const p = new URLSearchParams(Object.entries({ q: text, in: category, need }).filter(([, v]) => v));
    history.replaceState(null, '', `${BASE}/${p.size ? `?${p}` : ''}`);
  }, [text, category, need]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target as Element).closest('input, select, textarea')) { e.preventDefault(); search.current?.focus(); } };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const found = index.filter((e) => matches(e, words) && (need !== 'css' || !e.script) && (need !== 'options' || e.options.length > 0));
  const shown = found.filter((e) => !category || e.category === category);
  const groups = CATEGORIES.map((c) => [c, shown.filter((e) => e.category === c)] as const).filter(([, l]) => l.length);
  return (
    <main id="main" tabIndex={-1}>
      <div class="intro"><h1>Interface parts you can read, restyle and paste</h1>
        <p>{index.length} components in plain HTML, CSS and JavaScript. Each one is a single file with no dependencies. Change the look at the top and every preview follows.</p></div>
      <div class="finder"><label class="search"><span class="sr">Search components</span><input ref={search} type="search" value={text} placeholder="Search: slider, keyboard, canvas" onInput={(e) => setText(e.currentTarget.value)} /></label>
        <label>Show<select value={need} onChange={(e) => setNeed(e.currentTarget.value)}><option value="">Everything</option><option value="css">Works without a script</option><option value="options">Has options</option></select></label></div>
      <div class="catalogue">
        <nav aria-label="Categories"><ul><li><button aria-pressed={!category} onClick={() => setCategory('')}>All <span>{found.length}</span></button></li>
          {CATEGORIES.map((c) => { const n = found.filter((e) => e.category === c).length; return <li key={c}><button aria-pressed={category === c} disabled={!n} onClick={() => setCategory(c)}>{label(c)} <span>{n}</span></button></li>; })}</ul></nav>
        <div><p class="sr" role="status">{shown.length} components</p>
          {!shown.length && <div class="nothing"><h2>Nothing matches</h2><p>Try a shorter word, or <button class="link" onClick={() => { setText(''); setCategory(''); setNeed(''); }}>clear the search</button>.</p></div>}
          {groups.map(([c, list]) => <section key={c} aria-labelledby={`c-${c}`}><h2 id={`c-${c}`}>{label(c)}</h2><ul class="grid">{list.map((e) => <li key={e.id}><Thumb entry={e} look={look} /><h3><Link to={`/c/${e.id}/`}>{e.name}</Link></h3><p>{e.purpose}</p></li>)}</ul></section>)}</div>
      </div>
    </main>
  );
}

const WIDTHS: Record<string, string> = { Phone: '375px', Tablet: '768px', Full: '100%' };
const CODE = ['One file', 'HTML', 'CSS', 'JavaScript'] as const;

function Detail({ entry, look }: { entry: Entry; look: Look }) {
  const [c, setC] = useState<Component>();
  const [failed, setFailed] = useState(false);
  const [values, setValues] = useState<Values>({});
  const [width, setWidth] = useState('Full');
  const [run, setRun] = useState(0);
  const [code, setCode] = useState<string>('One file');
  const [tool, setTool] = useState<string>(TOOLS[0]);
  useEffect(() => { let on = true; setC(undefined); setFailed(false); load(entry).then((x) => { if (on) { setC(x); setValues(defaults(x)); } }, () => on && setFailed(true)); return () => { on = false; }; }, [entry]);
  const start = useMemo(() => c && defaults(c), [c]);
  const done = useMemo(() => c && withValues(c, values), [c, values]);
  const others = index.filter((e) => e.category === entry.category && e.id !== entry.id);
  const at = index.indexOf(entry), next = index[(at + 1) % index.length]!, back = index[(at - 1 + index.length) % index.length]!;
  const p = done && parts(done, look);
  const text = done && p ? { 'One file': page(done, look), HTML: p.html, CSS: p.css, JavaScript: p.js }[code]! : '';
  const changed = start && c ? Object.fromEntries(Object.entries(values).filter(([k, v]) => v !== start[k])) : {};
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([page(done!, look)], { type: 'text/html' })); a.download = `${entry.id}.html`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  return (
    <main id="main" tabIndex={-1} class="detail">
      <p class="crumbs"><Link to="/">All components</Link><Link to={`/?in=${entry.category}`}>{label(entry.category)}</Link></p>
      <h1>{entry.name}</h1><p class="purpose">{entry.purpose}.</p>
      {failed && <p class="notice" role="alert">The code of this component did not load. <button class="link" onClick={() => location.reload()}>Reload the page</button></p>}
      <div class="bench">
        <div class="stage"><div class="stage-tools"><div class="switch" role="group" aria-label="Preview width">{Object.keys(WIDTHS).map((w) => <button key={w} aria-pressed={w === width} onClick={() => setWidth(w)}>{w}</button>)}</div><button class="link" onClick={() => setRun(run + 1)}>Start again</button></div>
          <div class="room"><div style={{ width: WIDTHS[width] }}><Frame key={run} entry={entry} look={look} values={values} title={`Live preview of ${entry.name}`} live /></div></div></div>
        <aside>
          {entry.options.length > 0 && start && <section aria-labelledby="options"><h2 id="options">Options</h2>
            {entry.options.map((o) => { const v = values[o.key] ?? ''; return <label key={o.key} class="option"><span>{o.label}<b>{v}</b></span><input type="range" min={o.min} max={o.max} step={o.step} value={parseFloat(v)} aria-valuetext={v} onInput={(e) => setValues({ ...values, [o.key]: e.currentTarget.value + (o.unit ?? '') })} /></label>; })}
            {Object.keys(changed).length > 0 && <button class="link" onClick={() => setValues(start)}>Back to the original values</button>}</section>}
          <section aria-labelledby="how"><h2 id="how">How it works</h2><p>{entry.how}</p></section>
          <section aria-labelledby="size"><h2 id="size">What you get</h2><p>{(entry.bytes / 1000).toFixed(1)} KB before compression, {entry.script ? 'HTML, CSS and JavaScript' : 'HTML and CSS only'}, no dependencies.</p></section>
        </aside>
      </div>
      {done && c && <>
        <section class="wide" aria-labelledby="code"><h2 id="code">Code</h2><p>The colours, type, options and corners you see are written into it. {code === 'One file' ? 'Save it as an HTML file and open it, and it runs.' : 'Paste the three parts into your page. The script goes at the end.'}{look.type !== 'System' && ' The font is named but not included.'}</p>
          <div class="bar"><Tabs name="Code" names={CODE.filter((n) => n !== 'JavaScript' || c.js)} at={code} set={setCode} /><Copy text={text} what={code === 'One file' ? 'file' : code} /><button class="button plain" onClick={download}>Download</button></div>
          <pre tabIndex={0} role="tabpanel" aria-label={code}>{text}</pre></section>
        <section class="wide" aria-labelledby="prompts"><h2 id="prompts">Hand it to a coding tool</h2><p>Download the file into a folder called parallex, then paste this. {TOOL_NOTES[tool as Tool].how} <a href={TOOL_NOTES[tool as Tool].source}>What {tool} expects</a></p>
          <div class="bar"><Tabs name="Tool" names={TOOLS} at={tool} set={setTool} /><Copy text={prompt(tool as Tool, c, changed)} what="prompt" /></div>
          <pre tabIndex={0} role="tabpanel" aria-label={`Prompt for ${tool}`} class="prose">{prompt(tool as Tool, c, changed)}</pre></section>
        <section class="wide" aria-labelledby="keep"><h2 id="keep">When you adapt it</h2><ul class="facts">{facts(c).map((f) => <li key={f}>{f}</li>)}</ul></section></>}
      {others.length > 0 && <section class="wide" aria-labelledby="more"><h2 id="more">More in {label(entry.category)}</h2><ul class="grid">{others.slice(0, 3).map((e) => <li key={e.id}><Thumb entry={e} look={look} /><h3><Link to={`/c/${e.id}/`}>{e.name}</Link></h3></li>)}</ul></section>}
      <nav class="steps" aria-label="Neighbours"><Link to={`/c/${back.id}/`}>Previous: {back.name}</Link><Link to={`/c/${next.id}/`}>Next: {next.name}</Link></nav>
    </main>
  );
}

function App() {
  const [path, setPath] = useState(here);
  const [look, setLook] = useState(savedLook);
  const [visit, setVisit] = useState(0);
  useEffect(() => { const on = () => { setPath(here()); setVisit((v) => v + 1); }; addEventListener('popstate', on); return () => removeEventListener('popstate', on); }, []);
  useEffect(() => { document.documentElement.dataset.dark = String(look.dark); try { localStorage.setItem('parallex.look', JSON.stringify(look)); } catch { /* not remembered, still applied */ } }, [look]);
  const id = path.match(/^\/c\/([\w-]+)\/?$/)?.[1], entry = index.find((e) => e.id === id), first = useRef(true);
  useEffect(() => { document.title = entry ? `${entry.name} - Parallex` : 'Parallex: interface parts you can read, restyle and paste'; if (first.current) { first.current = false; return; } scrollTo(0, 0); document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true }); }, [path]);
  return <>
    <a class="skip" href="#main">Skip to content</a>
    <header><Link to="/" class="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><path class="back" d="M4 7h7.500v24H4z" /><path class="front" fill-rule="evenodd" d="M13 1h5.500a10 10 0 0 1 0 20H13zm6 6.200v7.600a3.800 3.800 0 0 0 0-7.600z" /></svg>Parallex</Link><LookBar look={look} set={setLook} /><a href="https://github.com/obstinix/parallex">Source</a></header>
    {entry ? <Detail key={entry.id} entry={entry} look={look} /> : path === '/' ? <Catalogue key={visit} look={look} /> : <main id="main" tabIndex={-1} class="nothing"><h1>There is no such page</h1><p><Link to="/">See all components</Link></p></main>}
    <footer><p>MIT licence. Use the components in anything, with or without credit.</p></footer>
  </>;
}

render(<App />, document.getElementById('app')!);
