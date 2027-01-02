'use client';

import Link from 'next/link';
import { type CSSProperties, type KeyboardEvent, lazy, type PointerEvent, Suspense, useDeferredValue, useEffect, useRef, useState } from 'react';
import { type Value, writeValues } from '@/code/values.ts';
import { CopyButton } from '@/ui/copy-button.tsx';
import { Icon } from '@/ui/icons.tsx';
import styles from './bench.module.css';
import { CodeView } from './code-view.tsx';
import { Dials } from './dials.tsx';
import { Transport, type Width } from './transport.tsx';
import type { Changed, Dial, Form, Piece } from './types.ts';
import { useStage } from './use-stage.ts';

const Install = lazy(() => import('./install.tsx').then((module) => ({ default: module.Install })));
const Timing = lazy(() => import('./timing.tsx').then((module) => ({ default: module.Timing })));
const Prompts = lazy(() => import('./prompts.tsx').then((module) => ({ default: module.Prompts })));

type Tab = Form | 'install' | 'prompt';

const tabs: { id: Tab; name: string }[] = [
  { id: 'react', name: 'React' },
  { id: 'html', name: 'HTML' },
  { id: 'install', name: 'Install' },
  { id: 'prompt', name: 'Prompt' },
];
const NARROWEST = 300;
const pixels: Record<Width, number | null> = { full: null, tablet: 820, phone: 390 };

export function Bench({ piece, usage }: { piece: Piece; usage: string }) {
  const { meta, listing, dials } = piece;
  const [tab, setTab] = useState<Tab>('react');
  const [form, setForm] = useState<Form>('react');
  const [changed, setChanged] = useState<Changed>({ react: {}, html: {} });
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(1);
  const [tracing, setTracing] = useState(false);
  const [lit, setLit] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useState<number | null>(null);
  const [docked, setDocked] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const code = useRef<HTMLDivElement>(null);
  const grip = useRef<{ from: number; start: number } | null>(null);

  const address = `/stage/${meta.id}/${form}.html`;
  const { stage, ready, canReplay, overPart, marks } = useStage(frame, address, () => changed[form]);

  useEffect(() => {
    if (!ready) return;
    stage.current?.clock.setRate(paused ? 0 : rate);
  }, [ready, paused, rate, stage]);

  useEffect(() => {
    if (ready) stage.current?.trace(tracing);
  }, [ready, tracing, stage]);

  useEffect(() => {
    if (ready) stage.current?.show(lit);
  }, [ready, lit, stage]);

  useEffect(() => {
    if (window.location.hash !== '#prompt') return;
    setTab('prompt');
    code.current!.scrollIntoView();
  }, []);

  useEffect(() => {
    const look = () => {
      const passed = controls.current!.getBoundingClientRect().bottom < 64;
      const left = code.current!.getBoundingClientRect().bottom > 360;
      setDocked(passed && left);
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    return () => {
      window.removeEventListener('scroll', look);
      window.removeEventListener('resize', look);
    };
  }, []);

  const change = (next: Changed) => {
    const before = changed[form];
    setChanged(next);
    const values = listing[form].values;
    const moved: Record<number, string> = {};
    for (const index of new Set([...Object.keys(before), ...Object.keys(next[form])].map(Number))) {
      const text = next[form][index] ?? values[index]!.text;
      if (text !== (before[index] ?? values[index]!.text)) moved[index] = text;
    }
    stage.current?.change(moved);
  };

  const without = (from: Record<number, string>, index: number, text: string, standard: string) => {
    const next = { ...from, [index]: text };
    if (text === standard) delete next[index];
    return next;
  };

  const turn = (dial: Dial, value: number) => {
    const text = String(value);
    change({
      react: without(changed.react, dial.index.react, text, dial.standard),
      html: without(changed.html, dial.index.html, text, dial.standard),
    });
  };

  const write = (value: Value, text: string) => {
    const dial = dials.find((each) => each.index[form] === value.index);
    if (dial) return turn(dial, Number(text));
    change({ ...changed, [form]: without(changed[form], value.index, text, value.text) });
  };

  const valueOf = (dial: Dial) => Number(changed[form][dial.index[form]] ?? dial.standard);
  const copied = (which: Form) => writeValues(listing[which].source, listing[which].values, changed[which]);
  const setByDials = Object.fromEntries(
    dials.filter((dial) => dial.index.react in changed.react).map((dial) => [dial.prop, changed.react[dial.index.react]!]),
  );
  const anyChange = Object.keys(changed[form]).length > 0;

  const choose = (next: Tab) => {
    setTab(next);
    setLit(null);
    if (next === 'react' || next === 'html') setForm(next);
  };

  const tabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const side = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!side) return;
    event.preventDefault();
    const at = tabs.findIndex((each) => each.id === tab);
    const next = tabs[(at + side + tabs.length) % tabs.length]!;
    choose(next.id);
    event.currentTarget.querySelector<HTMLElement>(`#tab-${next.id}`)?.focus();
  };

  const replay = () => {
    setPaused(false);
    void stage.current?.replay();
  };

  const step = () => {
    setPaused(true);
    stage.current?.clock.setRate(0);
    stage.current?.clock.step();
  };

  const room = () => slot.current!.clientWidth;
  const resize = (next: number) => setWidth(next >= room() ? null : Math.max(NARROWEST, next));
  const chosen = (Object.keys(pixels) as Width[]).find((each) => pixels[each] === width) ?? null;

  const share = width && slot.current ? Math.round((width / room()) * 100) : 100;

  const edgeKeys = (event: KeyboardEvent) => {
    const side = { ArrowRight: 16, ArrowLeft: -16 }[event.key];
    if (!side) return;
    event.preventDefault();
    resize((width ?? room()) + side);
  };

  const shown = useDeferredValue(tab);
  const shownForm = shown === 'react' || shown === 'html';

  return (
    <div className={styles.bench}>
      <div className={styles.overlay}>
        <div
          className={styles.stage}
          data-stage-of={meta.id}
          data-docked={docked || undefined}
          data-sizing={grip.current ? '' : undefined}
          style={{ '--stage-width': width && !docked ? `${width}px` : '100%' } as CSSProperties}
        >
          <iframe ref={frame} key={address} src={address} title={`${meta.name}, running`} />
          <div
            role="separator"
            aria-label="Stage width"
            aria-orientation="vertical"
            aria-valuenow={share}
            aria-valuetext={width ? `${Math.round(width)} pixels` : 'Full width'}
            tabIndex={docked ? -1 : 0}
            className={styles.edge}
            onKeyDown={edgeKeys}
            onDoubleClick={() => setWidth(null)}
            onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              grip.current = { from: event.clientX, start: width ?? room() };
              frame.current!.style.pointerEvents = 'none';
            }}
            onPointerMove={(event) => grip.current && resize(grip.current.start + event.clientX - grip.current.from)}
            onPointerUp={() => {
              grip.current = null;
              frame.current!.style.pointerEvents = '';
            }}
          />
        </div>
      </div>
      <div ref={slot} className={styles.slot} />

      <div ref={controls} className={styles.controls} data-section={meta.name}>
        <Transport
          ready={ready}
          paused={paused}
          rate={rate}
          tracing={tracing}
          canReplay={canReplay}
          width={chosen}
          onPause={() => setPaused((now) => !now)}
          onStep={step}
          onReplay={replay}
          onTrace={() => setTracing((now) => !now)}
          onRate={setRate}
          onWidth={(next) => setWidth(pixels[next] && pixels[next]! < room() ? pixels[next] : null)}
        />
        <Suspense>{tracing ? <Timing marks={marks} /> : null}</Suspense>
        <Dials dials={dials} valueOf={valueOf} onChange={turn} />
      </div>

      <div ref={code} className={styles.take} data-section="Code">
        <div className={styles.tabs}>
          <div role="tablist" aria-label="Take it as" onKeyDown={tabKeys}>
            {tabs.map((each) => (
              <button
                key={each.id}
                id={`tab-${each.id}`}
                type="button"
                role="tab"
                aria-selected={tab === each.id}
                aria-controls="taken"
                tabIndex={tab === each.id ? 0 : -1}
                onClick={() => choose(each.id)}
              >
                {each.name}
              </button>
            ))}
          </div>
          {anyChange && shownForm ? (
            <button type="button" className={styles.reset} onClick={() => change({ react: {}, html: {} })}>
              <Icon name="replay" />
              <span>Reset values</span>
            </button>
          ) : null}
          {shownForm ? (
            <>
              <Link href="/license/" className={styles.free} title="This component is free to copy and use">MIT</Link>
              <CopyButton wide brief text={() => copied(form)} label="Copy" />
            </>
          ) : null}
        </div>
        <div id="taken" role="tabpanel" aria-labelledby={`tab-${tab}`} className={styles.panel}>
          {shownForm ? (
            <>
              <CodeView
                key={form}
                form={form}
                listing={listing[form]}
                dials={dials}
                spring={meta.spring}
                changed={changed[form]}
                lit={lit ?? overPart}
                open={open}
                onValue={write}
                onPart={setLit}
              />
              <button type="button" className={styles.more} aria-expanded={open} onClick={() => setOpen((now) => !now)}>
                {open ? `Show the first ${listing[form].brief} lines` : `Show the other ${listing[form].lines - listing[form].brief} lines`}
              </button>
            </>
          ) : null}
          <Suspense>
          {shown === 'install' ? <Install piece={piece} usage={usage} onCopySource={() => copied('react')} /> : null}
          {shown === 'prompt' ? (
            <Prompts meta={meta} react={copied('react')} html={copied('html')} values={setByDials} />
          ) : null}
          </Suspense>
        </div>
      </div>

      <div className={styles.parts} hidden={!shownForm}>
        <h2>Parts</h2>
        <ul>
          {meta.parts.map((part) => (
            <li key={part.name}>
              <button
                type="button"
                data-lit={(lit ?? overPart) === part.name || undefined}
                onPointerEnter={() => setLit(part.name)}
                onPointerLeave={() => setLit(null)}
                onFocus={() => setLit(part.name)}
                onBlur={() => setLit(null)}
                onClick={() => {
                  if (!shownForm) choose('react');
                  setOpen(true);
                  requestAnimationFrame(() => {
                    const lines = code.current!.querySelectorAll(`[data-part="${part.name}"]`);
                    lines[0]?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                  });
                }}
              >
                {part.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
