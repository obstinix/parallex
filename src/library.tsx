import { useEffect, useRef, useState } from 'preact/hooks';
import { BASE, EFFECTS, ENTRIES, GROUPS, label, matches, useSaved } from './site';
import { Tile } from './ui';

/** The wall grows by this many, so that its end can be reached. */
const STEP = 60;
const SHOW = ['Everything', 'Signature', 'Saved'] as const;
export function Library() {
  const query = new URLSearchParams(location.search), pick = <T extends string>(k: string, from: readonly T[], none: T | '') => from.find((x) => x === query.get(k)) ?? none;
  const [text, setText] = useState(query.get('q') ?? ''), [group, setGroup] = useState<string>(pick('in', GROUPS, '')), [effect, setEffect] = useState<string>(pick('does', Object.keys(EFFECTS), '')), [show, setShow] = useState<string>(pick('show', SHOW, 'Everything'));
  const [most, setMost] = useState(STEP), [open, setOpen] = useState(false), search = useRef<HTMLInputElement>(null), [saved] = useSaved();
  useEffect(() => { const p = new URLSearchParams(Object.entries({ q: text, in: group, does: effect, show: show === 'Everything' ? '' : show }).filter(([, v]) => v)); history.replaceState(null, '', `${BASE}/library/${p.size ? `?${p}` : ''}`); }, [text, group, effect, show]);
  useEffect(() => setMost(STEP), [text, group, effect, show]);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target as Element).closest('input, select, textarea')) { e.preventDefault(); search.current?.focus(); } }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, []);
  const words = text.toLowerCase().split(/\s+/).filter(Boolean), clear = () => { setText(''); setGroup(''); setEffect(''); setShow('Everything'); };
  const found = ENTRIES.filter((e) => matches(e, words) && (!effect || EFFECTS[effect]!(e)) && (show === 'Everything' || (show === 'Saved' ? saved.includes(e.id) : e.signature)));
  const shown = found.filter((e) => !group || e.category === group), on = [group && label(group), effect].filter(Boolean).join(', ');
  return <main id="main" tabIndex={-1} class="library">
    <div class="bar"><h1 class="sr">Library</h1>
      <input ref={search} type="search" aria-label="Search the library" value={text} placeholder={`Search ${ENTRIES.length} pieces`} onInput={(e) => setText(e.currentTarget.value)} />
      <div class="choices"><div class="tabs" role="group" aria-label="Show">{SHOW.map((s) => <button key={s} aria-pressed={show === s} onClick={() => setShow(s)}>{s}{s === 'Saved' && saved.length ? ` ${saved.length}` : ''}</button>)}</div>
        <button class="filter" aria-expanded={open} aria-controls="filters" onClick={() => setOpen(!open)}>{on ? `Filter: ${on}` : 'Filter'}</button></div>
      <div id="filters" class="filters" hidden={!open}>
        <div role="group" aria-label="Type"><button aria-pressed={!group} onClick={() => setGroup('')}>All types</button>{GROUPS.map((c) => { const n = found.filter((e) => e.category === c).length; return <button key={c} aria-pressed={group === c} disabled={!n} onClick={() => setGroup(c)}>{label(c)} <i>{n}</i></button>; })}</div>
        <div role="group" aria-label="Effect"><button aria-pressed={!effect} onClick={() => setEffect('')}>Any effect</button>{Object.keys(EFFECTS).map((k) => <button key={k} aria-pressed={effect === k} onClick={() => setEffect(k)}>{k}</button>)}</div></div>
      <p class="sr" role="status">{shown.length} components</p></div>
    {!shown.length && <div class="nothing"><h2>{show === 'Saved' && !saved.length ? 'Nothing saved yet' : 'Nothing matches'}</h2><p>{show === 'Saved' && !saved.length ? 'Use the ribbon under any component to keep it here, in this browser. ' : 'Try a shorter word, or '}<button class="link" onClick={clear}>{show === 'Saved' && !saved.length ? 'Show everything' : 'clear the search'}</button>.</p></div>}
    <ul class="wall">{shown.slice(0, most).map((e) => <Tile key={e.id} entry={e} n={ENTRIES.indexOf(e)} />)}</ul>
    {shown.length > most && <div class="further"><button class="button" onClick={() => { const next = shown[most]!.id; setMost(most + STEP); requestAnimationFrame(() => document.querySelector<HTMLElement>(`.wall a[href$="/c/${next}/"]`)?.focus({ preventScroll: true })); }}>Show {Math.min(STEP, shown.length - most)} more</button><p>{most} of {shown.length}</p></div>}
  </main>;
}
