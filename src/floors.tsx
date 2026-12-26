/** The floors of the home page under the opening: live pieces, a bench to change one, one piece in every look, and the index. */
import { useEffect, useRef, useState } from 'preact/hooks';
import { DEFAULT_LOOK, defaults, page, PALETTES, prompt, react, TOOLS, withValues, type Component, type Tool } from './core';
import { Line } from './home';
import { Frame, load, Poster } from './preview';
import { ENTRIES, GROUPS, label } from './site';
import { Copy, Link, Tabs, Tile } from './ui';

const entry = (id: string) => ENTRIES.find((e) => e.id === id)!;
/** Columns and rows of the show wall. They fill three bands of twelve. */
const PICKED: [id: string, cols: number, rows: number][] = [['record-crate', 7, 7], ['halftone', 5, 7], ['little-town', 4, 5], ['split-flap', 8, 5], ['poster-wall', 8, 6], ['helix-ladder', 4, 6]];
export function Wall() {
  return <section class="show-wall"><div class="head"><h2>Real pieces,<br />not pictures</h2><p>Everything here is running. Flick through the records, turn the town, throw the posters.</p></div>
    <ul>{PICKED.map(([id, w, h], n) => <Tile key={id} entry={entry(id)} n={n} fixed place={{ '--w': w, '--h2': h }} />)}</ul></section>;
}

const TRY = [['event-ticket', 'Ticket'], ['block-shadow-type', 'Headline'], ['wood-rings', 'Background'], ['knob-dial', 'Control']] as const;
export function Bench() {
  const [name, setName] = useState<string>('Headline'), [c, setC] = useState<Component>(), [values, setValues] = useState<Record<string, string>>({}), [tool, setTool] = useState<string>(TOOLS[0]!), id = TRY.find((t) => t[1] === name)![0];
  useEffect(() => { let on = true; void load(entry(id)).then((x) => { if (on) { setC(x); setValues(defaults(x)); } }); return () => { on = false; }; }, [id]);
  const ready = c?.id === id ? c : undefined, o = ready?.options[0], v = o ? values[o.key] ?? '' : '', line = ready && o ? (ready.css + '\n' + ready.html).split('\n').find((l) => l.includes(o.key.startsWith('--') ? `${o.key}:` : `${o.key}="`)) ?? '' : '', at = o ? line.indexOf(o.key) : 0;
  const now = ready && withValues(ready, values), changed = ready && o && v !== defaults(ready)[o.key] ? { [o.key]: v } : {};
  return <section class="workbench" aria-label="Change a piece">
    <div class="write"><h2>Change it here. Take it away.</h2><p>Move the control and watch the line of code it changes. What you copy is exactly what you see.</p>
      <Tabs name="Piece" names={TRY.map((t) => t[1])} at={name} set={setName} />
      {o && <><label class="slider"><span>{o.label}<b>{v}</b></span><input type="range" min={o.min} max={o.max} step={o.step} value={parseFloat(v)} aria-valuetext={v} onInput={(e) => setValues({ ...values, [o.key]: e.currentTarget.value + (o.unit ?? '') })} /></label>
        <pre><code><Line code={line.slice(Math.max(0, at - 34), at + 60)} option={o.key} value={v} /></code></pre></>}
      {now && <div class="row"><Copy text={() => page(now, DEFAULT_LOOK)} what="this file" /><Copy plain text={() => react(now, DEFAULT_LOOK)} what="as React" /></div>}
      <p>Or hand it to your coding tool. The prompt knows what must keep working.</p>
      <Tabs name="Coding tool" names={TOOLS} at={tool} set={setTool} />{ready && <div class="row"><Copy plain text={prompt(tool as Tool, ready, changed)} what="the prompt" /></div>}</div>
    <div class="see">{ready && <Frame entry={entry(id)} look={DEFAULT_LOOK} values={values} title={`${ready.name}, as you changed it`} live />}</div></section>;
}

export function Looks() {
  const names = Object.keys(PALETTES).filter((n) => n !== 'Yours'), [at, setAt] = useState('Cobalt'), [ready, setReady] = useState<Component>(), entry = ENTRIES.find((e) => e.id === 'closing-call')!;
  useEffect(() => { void load(entry).then(setReady); }, []);
  return <section class="looks"><div class="head"><h2>One piece,<br />every look</h2><p>Colours, type, corners and pace are a few variables. Set them once and every piece follows. <Link to="/studio/" class="more">Make your own in the Studio</Link></p></div>
    <div class="bars" role="group" aria-label="Palettes">{names.map((n) => { const t = PALETTES[n]!.light; return <div key={n} data-on={n === at ? '' : undefined} style={{ '--ground': t[0], '--on': t[2], '--accent-of': t[5] }}><button aria-label={`Show ${n}`} onClick={() => setAt(n)}><span>{n}</span></button>{n === at && ready && <Frame entry={entry} look={{ ...DEFAULT_LOOK, palette: n }} title={`Closing call in ${n}`} />}</div>; })}</div></section>;
}

export function Index() {
  const [group, setGroup] = useState<string>(), box = useRef<HTMLElement>(null), float = useRef<HTMLDivElement>(null), face = group && ENTRIES.find((e) => e.category === group);
  const follow = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; const b = box.current!.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; float.current!.style.transform = `translate(${Math.min(b.width - 380, x + 36)}px,${Math.max(20, Math.min(b.height - 300, y - 300))}px) rotate(-2deg)`; };
  return <section class="index" ref={box} onPointerMove={follow}><div class="head"><h2 class="sr">Everything, by kind</h2></div>
    <ul>{GROUPS.map((g) => <li key={g}><Link to={`/library/?in=${g}`} class="kind"><span onPointerEnter={() => setGroup(g)} onPointerLeave={() => setGroup(undefined)}>{label(g)}<i>{ENTRIES.filter((e) => e.category === g).length}</i></span></Link></li>)}</ul>
    <div class={`float${face ? ' on' : ''}`} ref={float} aria-hidden="true">{face && <Poster key={face.id} entry={face} />}</div>
    <p class="last"><Link to="/library/" class="button">Open the library</Link><span>{ENTRIES.length} components in {GROUPS.length} kinds, free to use in anything.</span></p></section>;
}
