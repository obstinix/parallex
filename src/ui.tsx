import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Entry } from 'virtual:index';
import { BASE, ENTRIES, go, label, matches, savedLook, useSaved } from './site';
import { STAGES } from './stages';
import { load, Poster } from './preview';
import { page } from './core';

export function Link({ to, children, turn, ...rest }: { to: string; children: ComponentChildren; turn?: 'on' | 'back'; class?: string; 'aria-current'?: 'page' | undefined; 'aria-label'?: string }) {
  return <a href={BASE + to} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go(to, turn); }} {...rest}>{children}</a>;
}

export function Copy({ text, what, plain, name = '' }: { text: string | (() => string | Promise<string>); what: string; plain?: boolean; name?: string }) {
  const [state, setState] = useState(''), timer = useRef(0);
  const copy = async () => { try { await navigator.clipboard.writeText(typeof text === 'string' ? text : await text()); setState('Copied'); } catch { setState('Copying is blocked here. Select the text instead'); } clearTimeout(timer.current); timer.current = window.setTimeout(() => setState(''), 2200); };
  return <button class={`button${plain ? ' plain' : ''} ${name}`.trim()} onClick={() => void copy()} aria-live="polite">{state || `Copy ${what}`}</button>;
}

export function Tabs({ names, at, set, name }: { names: readonly string[]; at: string; set: (n: string) => void; name: string }) {
  const move = (e: KeyboardEvent) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const next = names[(names.indexOf(at) + d + names.length) % names.length]!; set(next); (e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-name="${next}"]`)?.focus(); };
  return <div class="tabs" role="tablist" aria-label={name} onKeyDown={move}>{names.map((n) => <button key={n} role="tab" data-name={n} aria-selected={n === at} tabIndex={n === at ? 0 : -1} onClick={() => set(n)}>{n}</button>)}</div>;
}

export function Save({ entry }: { entry: Entry }) {
  const [saved, toggle] = useSaved(), on = saved.includes(entry.id);
  return <button class="save" aria-pressed={on} aria-label={`Save ${entry.name}`} onClick={() => toggle(entry.id)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5h10v13l-5-4-5 4z" /></svg></button>;
}

export function Tile({ entry, n, fixed, place }: { entry: Entry; n: number; fixed?: boolean; place?: Record<string, number> }) {
  const Name = fixed ? 'h3' : 'h2';
  const s = STAGES[entry.id];
  return <li class="tile" style={fixed ? place : { '--cols': s?.cols ?? 4, '--rows': s?.rows ?? 4 }}>
    <Poster entry={entry} n={n} /><Copy name="quick" text={async () => page(await load(entry), savedLook())} what="code" /><div class="caption"><Name><Link to={`/c/${entry.id}/`}>{entry.name}</Link></Name><span>{label(entry.category)}</span><Save entry={entry} /></div></li>;
}

/** Ctrl or Cmd and K, from anywhere. It appears at once: people who use it, use it often. */
export function Finder() {
  const box = useRef<HTMLDialogElement>(null), [text, setText] = useState(''), [at, setAt] = useState(0);
  const found = ENTRIES.filter((e) => matches(e, text.toLowerCase().split(/\s+/).filter(Boolean))).slice(0, 7);
  const open = () => { if (box.current!.open) return; setText(''); setAt(0); box.current!.showModal(); };
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (box.current!.open) box.current!.close(); else open(); } };
    addEventListener('keydown', key); addEventListener('find', open); return () => { removeEventListener('keydown', key); removeEventListener('find', open); };
  }, []);
  const take = (e?: Entry) => { if (e) { box.current!.close(); go(`/c/${e.id}/`); } };
  return <dialog ref={box} class="finder" aria-label="Find a component" onClick={(e) => { if (e.target === box.current) box.current!.close(); }}>
    <input autofocus role="combobox" aria-expanded="true" aria-controls="found" aria-activedescendant={found[at] ? `f-${found[at]!.id}` : undefined} aria-label="Find a component" placeholder="Find a component" value={text} onInput={(e) => { setText(e.currentTarget.value); setAt(0); }}
      onKeyDown={(e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && found.length) { e.preventDefault(); setAt((at + d + found.length) % found.length); } if (e.key === 'Enter') take(found[at]); }} />
    <ul id="found" role="listbox" aria-label="Components">{found.map((e, i) => <li key={e.id} id={`f-${e.id}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => take(e)}><b>{e.name}</b><span>{e.purpose}</span></li>)}</ul>
    {!found.length && <p>Nothing is called that. Try what it does, such as “drag” or “date”.</p>}
  </dialog>;
}
