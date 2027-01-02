'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { index } from '../../.generated/index.ts';
import { byGroup, type Entry } from '@/library/search.ts';
import { Choice } from '@/ui/choice.tsx';
import styles from './catalogue.module.css';
import { isTired } from './pace.ts';
import { packMedium, packWide } from './pack.ts';
import { Plate } from './plate.tsx';
import { Ruler } from './ruler.tsx';

const SORTED = 'tuggernaut-sorted';
const inputs = [
  { id: 'pointer', name: 'Pointer' },
  { id: 'drag', name: 'Drag' },
  { id: 'scroll', name: 'Scroll' },
  { id: 'keyboard', name: 'Keys' },
  { id: 'time', name: 'By itself' },
] as const;

const slug = (text: string) => text.toLowerCase().replaceAll(' ', '-');
const splits = (test: (entry: Entry) => boolean) => index.some(test) && !index.every(test);
const offered = inputs.filter(({ id }) => splits((entry) => entry.inputs.includes(id)));
const needs = [...new Set(index.flatMap((entry) => entry.dependencies))];
const groupNames = byGroup(index).map(([group]) => group);

const watchAddress = (change: () => void) => {
  window.addEventListener('popstate', change);
  window.addEventListener(SORTED, change);
  return () => {
    window.removeEventListener('popstate', change);
    window.removeEventListener(SORTED, change);
  };
};

function sort(name: string, value: string) {
  const address = new URL(location.href);
  if (value) address.searchParams.set(name, value);
  else address.searchParams.delete(name);
  address.hash = '';
  const apply = () => {
    history.replaceState(history.state, '', address);
    window.dispatchEvent(new Event(SORTED));
  };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
  document.documentElement.dataset.sorting = '';
  const change = document.startViewTransition(() => flushSync(apply));
  void change.finished.finally(() => delete document.documentElement.dataset.sorting);
}

const same = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every((each) => b.has(each));

const AHEAD = { one: 2, many: 5 };
const KEPT = 3;

function useLive(shown: Entry[]) {
  const [live, setLive] = useState<Set<string>>(new Set());
  const [at, setAt] = useState('');
  const asked = useRef('');

  useEffect(() => {
    let places: { id: string; top: number; bottom: number }[] = [];
    let left: string[] = [];
    let before = new Set<string>();
    let last = scrollY;
    let down = true;
    let frame = 0;

    const look = () => {
      frame = 0;
      const [top, bottom] = [scrollY, scrollY + innerHeight];
      if (top !== last) down = top > last;
      last = top;
      const on = places.filter((each) => each.bottom > top && each.top < bottom);
      const ahead = innerWidth < 1080 || isTired() ? AHEAD.one : AHEAD.many;
      const below = places.filter((each) => each.top >= bottom).slice(0, ahead);
      const above = places.filter((each) => each.bottom <= top).slice(-ahead).reverse();
      const next = (down ? [...below, ...above] : [...above, ...below]).slice(0, ahead);
      const wanted = new Set([...on, ...next].map(({ id }) => id));
      left = [...[...before].filter((id) => !wanted.has(id)), ...left.filter((id) => !wanted.has(id) && !before.has(id))].slice(0, KEPT);
      before = wanted;
      const all = new Set([...wanted, ...left]);
      setLive((now) => (same(now, all) ? now : all));
      const middle = (top + bottom) / 2;
      const nearest = on.reduce((best, each) => (Math.abs((each.top + each.bottom) / 2 - middle) < Math.abs((best.top + best.bottom) / 2 - middle) ? each : best), on[0] ?? { id: '', top: 0, bottom: 0 });
      const named = on.find((each) => each.id === asked.current && each.top >= top && each.bottom <= bottom + 60);
      if (!named) asked.current = '';
      setAt(named?.id ?? nearest.id);
    };
    const follow = () => {
      frame ||= requestAnimationFrame(look);
    };
    const measure = () => {
      places = [...document.querySelectorAll<HTMLElement>('[data-plate]')]
        .map((element) => {
          const box = element.getBoundingClientRect();
          return { id: element.dataset.plate!, top: box.top + scrollY, bottom: box.bottom + scrollY };
        })
        .sort((a, b) => a.top - b.top);
      follow();
    };

    measure();
    const sized = new ResizeObserver(measure);
    sized.observe(document.body);
    window.addEventListener('scroll', follow, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      window.removeEventListener('scroll', follow);
    };
  }, [shown]);

  return { live, at, ask: (id: string) => void (asked.current = id) };
}

export function Catalogue() {
  const address = useSyncExternalStore(watchAddress, () => location.search, () => '');
  const asked = new URLSearchParams(address);
  const group = asked.get('group') ?? '';
  const input = asked.get('input') ?? '';
  const needed = asked.get('needs') ?? '';
  const list = useRef<HTMLDivElement>(null);

  const shown = useMemo(
    () =>
      index.filter(
        (entry) =>
          (!group || slug(entry.group) === group) &&
          (!input || entry.inputs.includes(input as Entry['inputs'][number])) &&
          (!needed || (needed === 'nothing' ? !entry.dependencies.length : entry.dependencies.includes(needed))),
      ),
    [group, input, needed],
  );
  const loose = shown.length !== index.length;
  const [wide, medium] = useMemo(() => {
    const ids = shown.map(({ id }) => id);
    return [packWide(ids, !loose), packMedium(ids)];
  }, [shown, loose]);
  const { live, at, ask } = useLive(shown);

  return (
    <>
      <div className={styles.sort} role="group" aria-label="Sort out">
        <Choice legend="Moved by" hideLegend options={[{ id: '', name: 'Everything' }, ...offered]} value={input} onChange={(value) => sort('input', value)} />
        <label className={styles.pick}>
          <span className="visually-hidden">Group</span>
          <select value={group} onChange={(event) => sort('group', event.target.value)}>
            <option value="">All groups</option>
            {groupNames.map((name) => (
              <option key={name} value={slug(name)}>{name}</option>
            ))}
          </select>
        </label>
        {needs.length ? (
          <label className={styles.pick}>
            <span className="visually-hidden">Packages</span>
            <select value={needed} onChange={(event) => sort('needs', event.target.value)}>
              <option value="">Any package</option>
              <option value="nothing">No packages</option>
              {needs.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        ) : null}
        <p role="status">{loose ? `${shown.length} of ${index.length}` : ''}</p>
      </div>

      <div className={styles.body}>
        <Ruler entries={shown} at={at} onAsk={ask} />
        <div ref={list}>
          <h2 className="visually-hidden">{groupNames.find((name) => slug(name) === group) ?? 'Best first'}</h2>
          <div className={styles.grid}>
            {shown.map((entry, position) => (
              <Plate key={entry.id} entry={entry} live={live.has(entry.id)} wide={wide.get(entry.id)!} medium={medium.get(entry.id)!} eager={position < 3} />
            ))}
          </div>
          {shown.length ? null : (
            <p className={styles.none}>
              Nothing here is both. <button type="button" onClick={() => sort('input', '')}>Show every way to move it</button>
            </p>
          )}
        </div>
      </div>
    </>
  );
}
