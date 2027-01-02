'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type KeyboardEvent, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useField } from '@/field/provider.tsx';
import { barPoints, FIXED } from '@/field/shapes.ts';
import styles from './bar.module.css';
import { GroundSwitch } from './ground-switch.tsx';
import { Icon } from './icons.tsx';
import { Wordmark } from './mark.tsx';
import { places } from './places.ts';
import { inTriangle, type Point } from './triangle.ts';

const Menu = lazy(() => import('./menu.tsx').then((module) => ({ default: module.Menu })));
const Search = lazy(() => import('./search.tsx').then((module) => ({ default: module.Search })));
const fetchShelf = () => import('./shelf.tsx').then((module) => ({ default: module.Shelf }));
const Shelf = lazy(fetchShelf);

const MARKER_SLIVERS = 96;
const HOVER_WAIT = 120;
const LEAVE_WAIT = 180;

export function Bar() {
  const path = usePathname();
  const field = useField();
  const bar = useRef<HTMLElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLAnchorElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const left = useRef<Point>({ x: 0, y: 0 });
  const [away, setAway] = useState(false);
  const [moved, setMoved] = useState(false);
  const [section, setSection] = useState('');
  const [open, setOpen] = useState(false);
  const [byKey, setByKey] = useState(false);
  const [searches, setSearches] = useState(0);
  const [menus, setMenus] = useState(0);
  const home = path === '/';
  const bare = home || path === '/field/';
  const solid = moved && !bare;

  useEffect(() => {
    field?.raise(solid);
  }, [field, solid]);

  useEffect(() => {
    const ask = (event: globalThis.KeyboardEvent) => {
      const typing = (event.target as Element).closest?.('input, textarea, select, [role="spinbutton"]');
      const together = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      if (!together && (event.key !== '/' || typing)) return;
      event.preventDefault();
      setSearches((now) => now + 1);
    };
    window.addEventListener('keydown', ask);
    return () => window.removeEventListener('keydown', ask);
  }, []);

  useEffect(() => {
    setOpen(false);
    setAway(false);
  }, [path]);

  useEffect(() => {
    let last = window.scrollY;
    const follow = () => {
      const now = window.scrollY;
      const sections = [...document.querySelectorAll<HTMLElement>('[data-section]')];
      const passed = sections.filter((element) => element.getBoundingClientRect().top < window.innerHeight * 0.4);
      setSection(passed.at(-1)?.dataset.section ?? '');
      setMoved(now > 8);
      if (Math.abs(now - last) < 6) return;
      setAway(now > last && now > 120);
      if (now > last) setOpen(false);
      last = now;
    };
    follow();
    window.addEventListener('scroll', follow, { passive: true });
    return () => window.removeEventListener('scroll', follow);
  }, [path]);

  useEffect(() => {
    if (!field) return;
    const place = () => {
      const scope = away ? line.current : bar.current;
      const names = [...(scope?.querySelectorAll('[data-current] [data-name]') ?? [])];
      const box = names.map((name) => name.getBoundingClientRect()).find((each) => each.width > 0);
      const top = box ? (away ? 30 : (bar.current!.offsetHeight + 24) / 2 + 4) : -16;
      const spot = { left: box?.left ?? 20, top, width: box?.width ?? 60, height: 5 };
      field.shape('marker', barPoints(spot, MARKER_SLIVERS, FIXED), true);
    };
    const settled = setTimeout(place, away ? 120 : 0);
    window.addEventListener('resize', place);
    document.fonts.ready.then(place);
    return () => {
      clearTimeout(settled);
      window.removeEventListener('resize', place);
    };
  }, [field, path, away, section]);

  useEffect(() => {
    if (!open) return;
    const inside = (target: EventTarget | null) =>
      target instanceof Node && (shelf.current?.contains(target) || opener.current?.contains(target));
    const watch = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const point = { x: event.clientX, y: event.clientY };
      if (inside(event.target)) {
        clearTimeout(timer.current);
        timer.current = undefined;
        left.current = point;
        return;
      }
      const box = shelf.current!.getBoundingClientRect();
      const above = point.y >= box.top && point.y <= box.bottom;
      if (above || inTriangle(point, left.current, { x: box.left, y: box.top }, { x: box.right, y: box.top })) {
        clearTimeout(timer.current);
        timer.current = undefined;
        return;
      }
      timer.current ??= setTimeout(() => {
        timer.current = undefined;
        setOpen(false);
      }, LEAVE_WAIT);
    };
    const shut = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      if (shelf.current?.contains(document.activeElement)) opener.current?.focus();
    };
    const outside = (event: FocusEvent) => {
      if (!inside(event.target)) setOpen(false);
    };
    window.addEventListener('pointermove', watch);
    window.addEventListener('keydown', shut);
    document.addEventListener('focusin', outside);
    return () => {
      clearTimeout(timer.current);
      timer.current = undefined;
      window.removeEventListener('pointermove', watch);
      window.removeEventListener('keydown', shut);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);

  const openByKey = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    setByKey(true);
    setOpen(true);
  };

  const nameOf = (href: string, name: string) => ({
    className: styles.place,
    href,
    'data-current': path.startsWith(href) || undefined,
    'aria-current': path === href ? ('page' as const) : undefined,
    children: <span data-name>{name}</span>,
  });

  return (
    <>
      <header
        ref={bar}
        className={styles.bar}
        data-away={(away && !open) || undefined}
        data-home={home || undefined}
        data-solid={solid || (open && !bare) || undefined}
        onFocus={() => setAway(false)}
      >
        <Link
          href="/"
          className={styles.home}
          data-current={home || undefined}
          aria-current={home ? 'page' : undefined}
          aria-label="Parallex, home"
          data-clear="7"
        >
          <span data-name>
            <Wordmark />
          </span>
        </Link>
        <div className={styles.side} data-clear="2" data-clear-radius="14">
          <nav aria-label="Site" className={styles.places}>
            {places.map(({ href, name }) =>
              href === '/components/' ? (
                <Link
                  key={href}
                  ref={opener}
                  {...nameOf(href, name)}
                  aria-expanded={open}
                  aria-controls="shelf"
                  onKeyDown={openByKey}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'mouse') return;
                    left.current = { x: event.clientX, y: event.clientY };
                    void fetchShelf();
                    clearTimeout(timer.current);
                    timer.current = setTimeout(() => {
                      timer.current = undefined;
                      setByKey(false);
                      setOpen(true);
                    }, HOVER_WAIT);
                  }}
                  onPointerLeave={() => {
                    if (open) return;
                    clearTimeout(timer.current);
                    timer.current = undefined;
                  }}
                />
              ) : (
                <Link key={href} prefetch={false} {...nameOf(href, name)} />
              ),
            )}
          </nav>
          <button type="button" className={styles.search} aria-keyshortcuts="/ Control+K Meta+K" onClick={() => setSearches((now) => now + 1)}>
            <Icon name="search" />
            <span>Search</span>
          </button>
          <span className={styles.ground}>
            <GroundSwitch />
          </span>
          <button type="button" className={styles.menu} aria-label="Menu" aria-haspopup="dialog" onClick={() => setMenus((now) => now + 1)}>
            <Icon name="menu" />
          </button>
        </div>
      </header>
      <div ref={shelf} id="shelf" className={styles.shelf} data-open={open || undefined} inert={!open}>
        <Suspense>{open ? <Shelf onLeave={() => setOpen(false)} takeFocus={byKey} /> : null}</Suspense>
      </div>
      <div ref={line} className={styles.line} data-shown={(away && section !== '') || undefined} aria-hidden="true">
        <span data-current>
          <span data-name>{section}</span>
        </span>
      </div>
      <Suspense>
        {menus ? <Menu asked={menus} path={path} /> : null}
        {searches ? <Search asked={searches} /> : null}
      </Suspense>
    </>
  );
}
