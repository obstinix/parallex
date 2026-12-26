import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Entry } from 'virtual:index';
import { CORNERS, DEFAULT_LOOK, defaults, facts, MOTION, page, PALETTES, parts, prompt, react as generated, TOOL_NOTES, TOOLS, TYPES, withValues, type Component, type Look, type Tool, type Values } from './core';
import { Frame, load } from './preview';
import { ENTRIES, go, keepLook, label, savedLook } from './site';
import { STAGES } from './stages';
import { Copy, Link, Save, Tabs, Tile } from './ui';

const written = import.meta.glob<string>('../library/react/*.tsx', { query: '?raw', import: 'default' });
const WIDTHS: Record<string, string> = { Full: '100%', Tablet: '768px', Phone: '375px' };

function Choice({ name, options, at, set }: { name: string; options: string[]; at: string; set: (v: string) => void }) {
  return <fieldset class="choice"><legend>{name}</legend>{options.map((o) => <label key={o}><input type="radio" name={name} checked={o === at} onChange={() => set(o)} /><span>{o}</span></label>)}</fieldset>;
}

function LookPanel({ look, set }: { look: Look; set: (l: Look) => void }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const out = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current!.contains(e.target as Node)) { setOpen(false); if (e instanceof KeyboardEvent) box.current!.querySelector('button')!.focus(); } }; addEventListener('pointerdown', out); addEventListener('keydown', out); return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', out); }; }, [open]);
  return <div class="look" ref={box}><button class="button plain" aria-expanded={open} aria-controls="look" onClick={() => setOpen(!open)}>Look: {look.palette}{look.dark ? ', dark' : ''}</button>
    <div id="look" class="sheet-of-looks" hidden={!open}>
      <fieldset class="swatches"><legend>Palette</legend>{Object.entries(PALETTES).map(([name, p]) => { const t = p[look.dark ? 'dark' : 'light']; return <label key={name} title={name}><input type="radio" name="palette" checked={look.palette === name} onChange={() => set({ ...look, palette: name })} /><span class="sr">{name}</span><i style={{ background: t[0] }}><b style={{ background: t[5] }} /></i></label>; })}</fieldset>
      <label class="tick"><input type="checkbox" checked={look.dark} onChange={(e) => set({ ...look, dark: e.currentTarget.checked })} /><span>Dark</span></label>
      <Choice name="Type" options={Object.keys(TYPES)} at={look.type} set={(type) => set({ ...look, type })} /><Choice name="Corners" options={Object.keys(CORNERS)} at={look.corners} set={(corners) => set({ ...look, corners })} /><Choice name="Motion" options={Object.keys(MOTION)} at={look.motion} set={(motion) => set({ ...look, motion })} />
      {JSON.stringify(look) !== JSON.stringify(DEFAULT_LOOK) && <button class="link" onClick={() => set(DEFAULT_LOOK)}>Back to the house look</button>}</div></div>;
}

/** The code, line by line, with the line you just changed held in view. */
function Code({ text, name, hit, value }: { text: string; name: string; hit: string; value: string }) {
  const box = useRef<HTMLPreElement>(null), lines = useMemo(() => text.split('\n'), [text]);
  const at = hit ? lines.findIndex((l) => hit.startsWith('--') ? l.includes(`${hit}:${value}`) || l.includes(`${hit}: ${value}`) : l.includes(`${hit}="${value}"`)) : -1;
  useEffect(() => { if (at < 0) return; const pre = box.current!, line = pre.querySelector<HTMLElement>('.hit')!; pre.scrollTop = line.offsetTop - pre.clientHeight / 3; const m = line.querySelector('mark'); if (m) pre.scrollLeft = Math.max(0, m.offsetLeft - pre.clientWidth / 2); }, [at, value]);
  return <pre ref={box} tabIndex={0} role="tabpanel" aria-label={name}><code>{lines.map((l, i) => { if (i !== at) return <span key={i}>{l}{'\n'}</span>; const from = l.indexOf(hit) + l.slice(l.indexOf(hit)).indexOf(value), to = from + value.length; return <span key={i} class="hit">{l.slice(0, from)}<mark>{l.slice(from, to)}</mark>{l.slice(to)}{'\n'}</span>; })}</code></pre>;
}

export function Detail({ entry }: { entry: Entry }) {
  const [look, setLook] = useState(savedLook), [c, setC] = useState<Component>(), [failed, setFailed] = useState(false), [values, setValues] = useState<Values>({}), [hit, setHit] = useState('');
  const [width, setWidth] = useState('Full'), [run, setRun] = useState(0), [code, setCode] = useState('One file'), [tool, setTool] = useState<string>(TOOLS[0]), [jsx, setJsx] = useState('');
  useEffect(() => keepLook(look), [look]);
  useEffect(() => { let on = true; load(entry).then((x) => { if (on) { setC(x); setValues(defaults(x)); } }, () => on && setFailed(true)); void written[`../library/react/${entry.id}.tsx`]?.().then((s) => on && setJsx(s)); return () => { on = false; }; }, [entry]);
  const at = ENTRIES.indexOf(entry), next = ENTRIES[(at + 1) % ENTRIES.length]!, back = ENTRIES[(at - 1 + ENTRIES.length) % ENTRIES.length]!;
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || (e.target as Element).closest('input, textarea, [role=tablist], dialog, pre')) return; if (e.key === 'ArrowRight') go(`/c/${next.id}/`); if (e.key === 'ArrowLeft') go(`/c/${back.id}/`, 'back'); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [entry]);
  const start = useMemo(() => c && defaults(c), [c]), done = useMemo(() => c && withValues(c, values), [c, values]), p = done && parts(done, look);
  const text = done && p ? { 'One file': page(done, look), HTML: p.html, CSS: p.css, JavaScript: p.js, React: jsx || generated(done, look) }[code]! : '';
  const changed = start ? Object.fromEntries(Object.entries(values).filter(([k, v]) => v !== start[k])) : {}, option = entry.options.find((o) => o.key === hit);
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([page(done!, look)], { type: 'text/html' })); a.download = `${entry.id}.html`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const related = ENTRIES.filter((e) => e.id !== entry.id).map((e) => ({ e, n: e.tags.filter((t) => entry.tags.includes(t)).length + (e.category === entry.category ? 2 : 0) + (STAGES[e.id] ? .5 : 0) })).sort((a, b) => b.n - a.n).slice(0, 3).map((x) => x.e);
  const change = (key: string, v: string) => { setHit(key); setValues({ ...values, [key]: v }); if (code !== 'One file') { if (key.startsWith('--') && code !== 'CSS') setCode('CSS'); if (!key.startsWith('--') && code !== 'HTML') setCode('HTML'); } };
  return <main id="main" tabIndex={-1} class="detail">
    <section class={`show${look.dark ? ' dark' : ''}`} style={{ '--ground': PALETTES[look.palette]![look.dark ? 'dark' : 'light'][0], '--on': PALETTES[look.palette]![look.dark ? 'dark' : 'light'][2] }} aria-label="Live stage">
      <div class="room"><div style={{ width: WIDTHS[width] }}><Frame key={run} entry={entry} look={look} values={values} title={`Live preview of ${entry.name}`} live /></div></div>
      <div class="tools"><div class="tabs" role="group" aria-label="Preview width">{Object.keys(WIDTHS).map((w) => <button key={w} aria-pressed={w === width} onClick={() => setWidth(w)}>{w}</button>)}</div><button class="link" onClick={() => setRun(run + 1)}>Start again</button></div></section>
    <div class="name"><h1 style={{ '--n': Math.max(...entry.name.split(' ').map((w) => w.length)) }}>{entry.name}</h1><nav aria-label="Neighbours"><Link to={`/c/${back.id}/`} turn="back" aria-label={`Previous: ${back.name}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7" /></svg></Link><Link to={`/c/${next.id}/`} aria-label={`Next: ${next.name}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" /></svg></Link></nav></div>
    {failed && <p class="notice" role="alert">The code of this component did not load. <button class="link" onClick={() => location.reload()}>Reload the page</button></p>}
    <div class="bench">
      <aside><p class="purpose">{entry.purpose}.</p>
        <div class="row"><LookPanel look={look} set={setLook} /><Save entry={entry} /></div>
        {start && entry.options.map((o) => { const v = values[o.key] ?? ''; return <label key={o.key} class="slider"><span>{o.label}<b>{v}</b></span><input type="range" min={o.min} max={o.max} step={o.step} value={parseFloat(v)} aria-valuetext={v} onInput={(e) => change(o.key, e.currentTarget.value + (o.unit ?? ''))} /></label>; })}
        {Object.keys(changed).length > 0 && <button class="link" onClick={() => { setValues(start!); setHit(''); }}>Back to the original values</button>}</aside>
      <section aria-labelledby="code"><h2 id="code" class="sr">Code</h2>
        <div class="bar"><Tabs name="Code" names={['One file', 'HTML', 'CSS', ...(entry.script ? ['JavaScript'] : []), 'React']} at={code} set={setCode} /><Copy text={text} what={code === 'One file' ? 'file' : code} /><button class="button plain" onClick={download}>Download</button></div>
        <Code text={text} name={code} hit={option ? hit : ''} value={values[hit] ?? ''} />
        <p class="hint">{{ 'One file': 'Save it as an HTML file and open it. It runs by itself, with your options and look written in.', React: jsx ? 'A React component written by hand, with your own content as props. Needs react 18 or newer and nothing else.' : 'The same markup, styles and script as a React component. The options are props and everything stops when it unmounts. Needs react 18 or newer and nothing else.' }[code] ?? 'Paste the three parts into your page. The script goes at the end.'}{look.type !== 'System' && code !== 'React' ? ' The typeface is named, not included.' : ''}</p></section></div>
    <div class="notes">
      <section><h2>How it works</h2><p>{entry.how}</p></section>
      <section><h2>What you get</h2><p>{(entry.bytes / 1000).toFixed(1)} KB before compression, in {entry.script ? 'HTML, CSS and JavaScript' : 'HTML and CSS only'}. Dependencies: none.</p></section>
      {c && <section><h2>Access and adapting it</h2>{entry.notes && <p>{entry.notes}</p>}<ul>{facts(c).map((f) => <li key={f}>{f}</li>)}</ul></section>}</div>
    {done && c && <section class="prompts" aria-labelledby="prompts"><h2 id="prompts">Hand it to your coding tool</h2><p>Download the file into a folder called parallex, then paste this. {TOOL_NOTES[tool as Tool].how} <a href={TOOL_NOTES[tool as Tool].source}>What {tool} expects</a></p>
      <div class="bar"><Tabs name="Tool" names={TOOLS} at={tool} set={setTool} /><Copy text={prompt(tool as Tool, c, changed)} what="prompt" /></div><pre tabIndex={0} role="tabpanel" aria-label={`Prompt for ${tool}`} class="prose">{prompt(tool as Tool, c, changed)}</pre></section>}
    <section class="related" aria-labelledby="more"><div class="name"><h2 id="more">Close to this</h2><Link to={`/library/?in=${entry.category}`}>All in {label(entry.category)}</Link></div><ul class="trio">{related.map((e, n) => <Tile key={e.id} entry={e} n={n} fixed />)}</ul></section>
  </main>;
}
