/** The floors of the home page under the opening: every group, how taking a piece works, and one piece in every look. */
import { useEffect, useState } from 'preact/hooks';
import { DEFAULT_LOOK, page, PALETTES, prompt, TOOLS, withValues, type Component, type Tool } from './core';
import { Frame, load, Poster } from './preview';
import { get } from './scene';
import { ENTRIES, GROUPS, label } from './site';
import { Copy, Link, Tabs } from './ui';

export function Shelf() {
  const [group, setGroup] = useState(GROUPS.includes('three-d') ? 'three-d' : GROUPS[0]!), face = ENTRIES.find((e) => e.category === group)!;
  return <section class="shelf"><div class="head"><h2>{GROUPS.length} shelves</h2><p>From one good button to a whole scene. Rest on a shelf to see something from it.</p></div>
    <div class="floor"><ul>{GROUPS.map((g) => <li key={g} onPointerEnter={(e) => e.pointerType === 'mouse' && setGroup(g)} onFocusIn={() => setGroup(g)}><a href={`${import.meta.env.BASE_URL}library/?in=${g}`} data-on={g === group ? '' : undefined}>{label(g)}<i>{ENTRIES.filter((e) => e.category === g).length}</i></a></li>)}</ul>
      <div class="pile"><Poster key={face.id} entry={face} /><Link to={`/c/${face.id}/`} class="button go">Open {face.name}</Link></div></div></section>;
}

const TICKET = 'event-ticket';
export function Way() {
  const [notch, setNotch] = useState('14px'), [tool, setTool] = useState<string>(TOOLS[0]!), c = get(TICKET), entry = ENTRIES.find((e) => e.id === TICKET)!, o = c.options.find((x) => x.key === '--notch')!, now = withValues(c, { '--notch': notch });
  const text = prompt(tool as Tool, c, notch === '14px' ? {} : { '--notch': notch });
  return <section class="way"><h2>Take it,<br />change it,<br />own it</h2><ol>
    <li><div class="plate"><header>{TICKET}.html</header><pre aria-hidden="true">{page(now, DEFAULT_LOOK).split('\n').filter((l) => l.trim()).slice(0, 16).join('\n')}</pre><Copy name="copy" text={() => page(now, DEFAULT_LOOK)} what="this file" /></div><div><h3>Take it</h3><p>Every piece is one file. Copy it and it runs. There is nothing to install.</p></div></li>
    <li><div class="plate"><header><span>--notch: <mark>{notch}</mark></span></header><div class="stagehand"><Frame entry={entry} look={{ ...DEFAULT_LOOK, palette: 'Key' }} values={{ '--notch': notch }} title="Event ticket with your notch" />
      <label class="slider"><span>{o.label}<b>{notch}</b></span><input type="range" min={o.min} max={o.max} step={o.step} value={parseFloat(notch)} aria-valuetext={notch} onInput={(e) => setNotch(`${e.currentTarget.value}px`)} /></label></div></div><div><h3>Change it</h3><p>Move a control and watch the line it changes. The file you copy changes with it.</p></div></li>
    <li><div class="plate"><header><Tabs name="Coding tool" names={TOOLS} at={tool} set={setTool} /></header><pre class="prose" aria-hidden="true">{text}</pre><Copy name="copy" text={text} what="prompt" /></div><div><h3>Hand it over</h3><p>Each piece comes with a prompt, so your coding tool can rebuild it inside your project.</p></div></li>
  </ol></section>;
}

export function Looks() {
  const names = Object.keys(PALETTES).filter((n) => n !== 'Yours'), [at, setAt] = useState('Cobalt'), [ready, setReady] = useState<Component>(), entry = ENTRIES.find((e) => e.id === 'closing-call')!;
  useEffect(() => { void load(entry).then(setReady); }, []);
  return <section class="looks"><div class="head"><h2>One piece,<br />every look</h2><p>Colours, type, corners and pace are a few variables. Set them once and every piece follows. <Link to="/studio/" class="more">Make your own in the Studio</Link></p></div>
    <div class="bars" role="group" aria-label="Palettes">{names.map((n) => { const t = PALETTES[n]!.light; return <div key={n} data-on={n === at ? '' : undefined} style={{ '--ground': t[0], '--on': t[2], '--accent-of': t[5] }}><button aria-label={`Show ${n}`} onClick={() => setAt(n)}><span>{n}</span></button>{n === at && ready && <Frame entry={entry} look={{ ...DEFAULT_LOOK, palette: n }} title={`Closing call in ${n}`} />}</div>; })}</div></section>;
}
