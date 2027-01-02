'use client';

import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import type { Magnet } from '@/field/field.ts';
import { useField, useSheet } from '@/field/provider.tsx';
import { drawnPoints, FIXED } from '@/field/shapes.ts';
import { curves, tween } from '@/motion/springs.ts';
import { installCommand } from '@/site.ts';
import { ButtonLink } from '@/ui/button.tsx';
import { CopyButton } from '@/ui/copy-button.tsx';
import { Icon } from '@/ui/icons.tsx';
import styles from './opening.module.css';
import type { Excerpt } from './listing.ts';
import { type Given, pieces } from './pieces.tsx';
import { Source } from './source.tsx';
import { put } from './live.ts';
import { setInView } from './in-view.ts';
import { Outline } from './outline.tsx';

const CLOSE = 520;
const DRAWN = 980;
const OPEN = 760;
const PAUSE = 9000;
const AFTER_USE = 5200;

type Show = { at: number; previous: number | null };
type Changes = Record<string, Record<number, string>>;

export function Opening({ excerpts }: { excerpts: Excerpt[] }) {
  const field = useField();
  const [show, setShow] = useState<Show>({ at: 0, previous: null });
  const [running, setRunning] = useState(true);
  const stand = useRef<HTMLDivElement>(null);
  const incoming = useRef<HTMLDivElement>(null);
  const leaving = useRef<HTMLDivElement>(null);
  const queue = useRef<{ stop: () => void } | null>(null);
  const used = useRef(0);
  const magnet = useRef<Magnet>(null);
  const piece = pieces[show.at]!;
  const excerpt = excerpts.find(({ id }) => id === piece.id)!;
  const whole = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(true);
  const [docked, setDocked] = useState(false);
  const [changes, setChanges] = useState<Changes>({});
  const [lit, setLit] = useState<string | null>(null);
  useSheet(near);

  const givenTo = (id: string): Given => {
    const { props } = excerpts.find((each) => each.id === id)!;
    return Object.fromEntries(Object.entries(changes[id] ?? {}).flatMap(([index, text]) => (props[Number(index)] ? [[props[Number(index)], Number(text)]] : [])));
  };

  const write = (changed: Record<number, string>) => {
    setChanges((now) => ({ ...now, [piece.id]: changed }));
    put(piece.id, Object.fromEntries(excerpt.values.map(([index, text]) => [index, changed[index] ?? text])));
  };

  useEffect(() => {
    const values = Object.entries(changes[piece.id] ?? {}).flatMap(([index, text]) => {
      const dial = excerpt.dials.find((each) => each.index.react === Number(index));
      return dial ? [[dial.prop, text]] : [];
    });
    setInView({ id: piece.id, values: Object.fromEntries(values) });
  }, [piece, excerpt, changes]);

  useEffect(() => {
    const look = () => {
      const end = whole.current!.getBoundingClientRect().bottom;
      setNear(end > window.innerHeight * 0.35);
      setDocked(window.scrollY > 24 && end > 0);
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, []);

  const change = useCallback(
    (to: number) => {
      used.current = performance.now();
      setShow((now) => (now.at === to ? now : { at: to, previous: now.at }));
    },
    [],
  );

  const setOpen = useCallback(
    (element: HTMLElement | null, value: number) => {
      if (!element) return;
      element.style.setProperty('--open', String(value));
      element.toggleAttribute('data-moving', value < 1);
      field?.open(element, value);
    },
    [field],
  );

  const energise = useCallback(
    (at: number) => {
      magnet.current?.release();
      magnet.current = field?.magnet(() => (incoming.current ? pieces[at]!.poles(incoming.current) : [])) ?? null;
    },
    [field],
  );

  useEffect(() => {
    energise(0);
    return () => magnet.current?.release();
  }, [energise]);

  useEffect(() => {
    if (show.previous === null) return;
    const from = leaving.current;
    const into = incoming.current;
    const next = pieces[show.at]!;
    if (!field || field.calm || !field.working) {
      setOpen(into, 1);
      energise(show.at);
      setShow((now) => ({ ...now, previous: null }));
      return;
    }
    let stopped = false;
    let running: ReturnType<typeof tween> | null = null;
    const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));
    queue.current?.stop();
    queue.current = {
      stop() {
        stopped = true;
        running?.stop();
        field.dissolve('drawing');
      },
    };
    const perform = async () => {
      magnet.current?.release();
      setOpen(into, 0);
      running = tween(1, 0, CLOSE, curves.leave, (value) => setOpen(from, value));
      await wait(CLOSE * 0.72);
      if (stopped) return;
      field.shape('drawing', drawnPoints(into!, next.drawing, 3.6, FIXED));
      await wait(DRAWN);
      if (stopped) return;
      energise(show.at);
      const box = into!.getBoundingClientRect();
      field.ring(box.left + box.width / 2, box.top + box.height / 2, 0.7);
      let freed = false;
      running = tween(0, 1, OPEN, curves.even, (value) => {
        setOpen(into, value);
        if (value > 0.6 && !freed) {
          freed = true;
          field.dissolve('drawing');
        }
      });
      if (await running.done) setShow((now) => ({ ...now, previous: null }));
    };
    void perform();
    return () => queue.current?.stop();
  }, [show.at, field, setOpen, energise]);

  useEffect(() => {
    if (!running || show.previous !== null || !field || field.calm || !field.working) return;
    const arrived = performance.now();
    const timer = setInterval(() => {
      const away = window.scrollY > window.innerHeight * 0.3;
      const busy = away || stand.current?.matches(':hover, :focus-within') || document.hidden;
      if (busy) used.current = performance.now();
      const now = performance.now();
      if (now - arrived > PAUSE && now - used.current > AFTER_USE) change((show.at + 1) % pieces.length);
    }, 400);
    return () => clearInterval(timer);
  }, [running, show, field, change]);

  const touched = () => {
    used.current = performance.now();
  };

  const choose = (at: number) => {
    setRunning(false);
    change(at);
  };

  const shown = show.previous === null ? [show.at] : [show.previous, show.at];

  return (
    <div ref={whole} className={styles.opening}>
      <div className={styles.rail}>
      <div ref={stand} className={styles.stand} data-docked={docked || undefined} onPointerDown={touched} onKeyDown={touched}>
        {shown.map((at) => {
          const each = pieces[at]!;
          const isIncoming = at === show.at;
          return (
            <div
              key={each.id}
              ref={isIncoming ? incoming : leaving}
              className={styles.piece}
              data-clear="4"
              data-clear-radius={each.radius}
              data-clear-pile="40"
              data-moving={show.previous !== null || undefined}
              inert={show.previous !== null}
              style={{ '--open': isIncoming && show.previous !== null ? 0 : 1, '--round': `${each.radius}px` } as CSSProperties}
            >
              {each.show(givenTo(each.id))}
            </div>
          );
        })}
        <Outline root={incoming} selector={show.previous === null ? excerpt.parts.find(({ name }) => name === lit)?.selector : undefined} />
      </div>
      </div>

      <div className={styles.say}>
        <div className={styles.words} data-clear="17" data-clear-radius="0">
          <h1 className={styles.headline}>
            Interface motion <span>you can pick up.</span>
          </h1>
          <p className={styles.line}>{piece.line}</p>
        </div>
        <ButtonLink href="/components/">Browse components</ButtonLink>
      </div>

      <div className={styles.take} data-clear="14" data-clear-radius="0">
        <div className={styles.choose}>
          <ul aria-label="What stands in the field">
            {pieces.map((each, at) => (
              <li key={each.id}>
                <button type="button" aria-pressed={at === show.at} onClick={() => choose(at)}>
                  {each.name}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={styles.hold}
            aria-label={running ? 'Stop changing by itself' : 'Keep changing by itself'}
            onClick={() => setRunning((now) => !now)}
          >
            <Icon name={running ? 'pause' : 'play'} />
          </button>
        </div>
        <div className={styles.command}>
          <code>{installCommand(piece.id)}</code>
          <CopyButton text={installCommand(piece.id)} label="Copy the install command" />
        </div>
      </div>

      <Source
        key={piece.id}
        excerpt={excerpt}
        name={piece.name.toLowerCase()}
        changed={changes[piece.id] ?? {}}
        measure={() => (incoming.current ? piece.taken(incoming.current) : {})}
        lit={lit}
        onPart={setLit}
        onChange={write}
      />
    </div>
  );
}
