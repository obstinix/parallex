/** Addresses, page turns, saved things. */
import { useEffect, useState } from 'preact/hooks';
import index, { type Entry } from 'virtual:index';
import { CORNERS, DEFAULT_LOOK, derive, MOTION, PALETTES, TYPES, type Look } from './core';
import { click } from './sound';
import { STAGES } from './stages';

export const label = (c: string) => c === 'three-d' ? '3D' : (c[0]!.toUpperCase() + c.slice(1)).replaceAll('-', ' ');
export const GROUPS = [...new Set(index.map((e) => e.category))].sort();
/** Wall order: staged pieces first, then the rest by group. Previous and next follow it too. */
const staged = Object.keys(STAGES), place = (e: Entry) => { const n = staged.indexOf(e.id); return n < 0 ? 999 : n; };
export const ENTRIES = [...index].sort((a, b) => place(a) - place(b));

/** The site may live in a folder, such as /parallex/ on GitHub Pages. */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const here = () => location.pathname.startsWith(BASE) ? location.pathname.slice(BASE.length) || '/' : location.pathname;
export function go(path: string, turn: 'on' | 'back' = 'on') {
  const move = () => { history.pushState(null, '', BASE + path); dispatchEvent(new PopStateEvent('popstate')); };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return move();
  document.documentElement.dataset.turn = turn; for (const i of [0, 1, 2]) setTimeout(() => click(.8 + i * .16), 130 + i * 90);
  document.startViewTransition(async () => { move(); await new Promise((r) => { setTimeout(r, 30); }); });
}

export const EFFECTS: Record<string, (e: Entry) => boolean> = {
  'Follows the pointer': (e) => /pointer|tilt|magnet|hover/.test(tags(e)), 'Can be dragged': (e) => /drag|swipe|reorder/.test(tags(e)), 'Moves with scroll': (e) => e.category === 'scroll' || /scroll/.test(tags(e)),
  '3D or shader': (e) => /3d|webgl|shader|perspective/.test(tags(e)) || e.category === 'three-d', 'Drawn on canvas': (e) => /canvas|webgl/.test(tags(e)), 'No script': (e) => !e.script,
};
const tags = (e: Entry) => `${e.tags.join(' ')} ${e.how}`.toLowerCase();
export function matches(e: Entry, words: string[]) { const text = `${e.name} ${label(e.category)} ${e.purpose} ${e.tags.join(' ')}`.toLowerCase(); return words.every((w) => text.includes(w)); }

function stored<T>(key: string, read: (v: unknown) => T | undefined, start: T): T { try { return read(JSON.parse(localStorage.getItem(key) ?? 'null')) ?? start; } catch { return start; } }
const keep = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* not remembered, still applied */ } };
/** The visitor's own colour is a palette like any other, made when the page starts. */
export let own = stored('parallex.own', (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined, '#e4572e');
PALETTES.Yours = derive(own);
export function setOwn(hex: string) { own = hex.toLowerCase(); PALETTES.Yours = derive(own); keep('parallex.own', own); }
export const savedLook = () => stored('parallex.look', (v) => { const l = { ...DEFAULT_LOOK, ...v as Look }; return l.palette in PALETTES && l.type in TYPES && l.corners in CORNERS && l.motion in MOTION ? l : undefined; }, DEFAULT_LOOK);
export const keepLook = (l: Look) => keep('parallex.look', l);

const changed = new EventTarget();
let saved = stored('parallex.saved', (v) => Array.isArray(v) ? v.filter((x): x is string => index.some((e) => e.id === x)) : undefined, [] as string[]);
export function useSaved() {
  const [list, set] = useState(saved);
  useEffect(() => { const on = () => set(saved); changed.addEventListener('saved', on); return () => changed.removeEventListener('saved', on); }, []);
  return [list, (id: string) => { saved = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id]; keep('parallex.saved', saved); changed.dispatchEvent(new Event('saved')); }] as const;
}
