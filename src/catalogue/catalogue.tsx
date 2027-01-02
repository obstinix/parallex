'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { index } from '../../.generated/index.ts';
import { byGroup, type Entry } from '@/library/search.ts';
import { Choice } from '@/ui/choice.tsx';
import styles from './catalogue.module.css';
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

function useLive(shown: Entry[]) {
  const [live, setLive] = useState<Set<string>>(new Set());
  const [at, setAt] = useState('');

  useEffect(() => {
    const most = matchMedia('(pointer: coarse), (width < 760px)').matches ? 2 : 6;
    let hovered = '';
    let waiting: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;

    const look = (settled: boolean) => {
      const plates = [...document.querySelectorAll<HTMLElement>('[data-plate]')].map((element) => {
        const box = element.getBoundingClientRect();
        return { id: element.dataset.plate!, far: Math.abs(box.top + box.height / 2 - innerHeight / 2), on: box.bottom > 0 && box.top < innerHeight, middle: box.bottom > innerHeight * 0.18 && box.top < innerHeight * 0.82 };
      });
      plates.sort((a, b) => a.far - b.far);
      setAt(plates[0]?.id ?? '');
      setLive((now) => {
        const kept = plates.filter(({ id, on }) => on && now.has(id)).map(({ id }) => id);
        const wanted = settled ? plates.filter(({ middle }) => middle).map(({ id }) => id) : [];
        const next = new Set([...(settled ? wanted : kept), ...(settled ? kept : [])].slice(0, most));
        if (hovered && settled && !next.has(hovered)) {
          if (next.size >= most) next.delete([...next].at(-1)!);
          next.add(hovered);
        }
        return same(now, next) ? now : next;
      });
    };
    const settle = () => {
      clearTimeout(waiting);
      waiting = setTimeout(() => look(true), 160);
    };
    const follow = () => {
      settle();
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        look(false);
      });
    };
    const point = (event: PointerEvent) => {
      const over = (event.target as Element).closest?.<HTMLElement>('[data-plate]')?.dataset.plate ?? '';
      if (over === hovered || event.pointerType !== 'mouse') return;
      hovered = over;
      settle();
    };

    look(true);
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    window.addEventListener('pointerover', point);
    return () => {
      clearTimeout(waiting);
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
      window.removeEventListener('pointerover', point);
    };
  }, [shown]);

  return { live, at };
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
  const groups = byGroup(shown);
  const loose = shown.length !== index.length;
  const { live, at } = useLive(shown);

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
        <Ruler groups={groups} at={at} />
        <div ref={list} className={styles.groups}>
          {groups.map(([name, entries], position) => (
            <section key={name} className={styles.group} data-section={name} aria-labelledby={slug(name)}>
              <h2 id={slug(name)}>{name}</h2>
              <div className={styles.grid}>
                {entries.map((entry) => (
                  <Plate key={entry.id} entry={entry} live={live.has(entry.id)} loose={loose} eager={position === 0} />
                ))}
              </div>
            </section>
          ))}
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
