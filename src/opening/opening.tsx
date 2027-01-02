'use client';

import Link from 'next/link';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { Run } from '@/machine/run.ts';
import { createSound, type Sound } from '@/machine/sound.ts';
import { Icon } from '@/ui/icons.tsx';
import styles from './opening.module.css';
import type { Phase, Show } from './show.ts';
import { ClothStill } from './still.tsx';

const loadMachine = () => import('@/machine/machine.tsx').then((module) => ({ default: module.Machine }));
const Machine = lazy(loadMachine);

type Mode = 'waiting' | 'cloth' | 'still';

export function Opening() {
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const run = useRef<Run | null>(null);
  const show = useRef<Show | null>(null);
  const [sound, setSound] = useState<Sound | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [mode, setMode] = useState<Mode>('waiting');
  const [handed, setHanded] = useState(false);
  const [phase, setPhase] = useState<Phase>('whole');
  const [covered, setCovered] = useState(true);
  const [moved, setMoved] = useState(false);
  const [loud, setLoud] = useState(false);
  const [calm, setCalm] = useState(false);
  const [under, setUnder] = useState({ left: true, right: true });

  useEffect(() => {
    let gone = false;
    const made = createSound();
    setSound(made);
    setCalm(matchMedia('(prefers-reduced-motion: reduce)').matches);
    const box = scene.current!;
    const measure = () => setSize({ width: box.clientWidth, height: box.clientHeight });
    const watch = new ResizeObserver(measure);
    const start = async () => {
      measure();
      watch.observe(box);
      const [{ createShow }] = await Promise.all([import('./show.ts'), loadMachine(), document.fonts.ready]);
      if (gone) return;
      show.current = createShow(box, canvas.current!, run, {
        phase: setPhase,
        covered: setCovered,
        under: (left, right) => setUnder((now) => (now.left === left && now.right === right ? now : { left, right })),
        ready: () => {
          setMode('cloth');
          setHanded(true);
        },
        lost: () => setMode('still'),
      });
      if (!show.current) setMode('still');
    };
    const waiting = requestAnimationFrame(() => setTimeout(() => void start(), 0));
    return () => {
      gone = true;
      cancelAnimationFrame(waiting);
      watch.disconnect();
      show.current?.stop();
      show.current = null;
      made.stop();
    };
  }, []);

  useEffect(() => {
    const { dataset } = document.documentElement;
    const tell = () => {
      const past = scene.current!.getBoundingClientRect().bottom < 60;
      const dark = past && [...document.querySelectorAll('[data-dark]')].some((each) => {
        const { top, bottom } = each.getBoundingClientRect();
        return top < 38 && bottom > 38;
      });
      for (const side of ['left', 'right'] as const) {
        dataset[side] = dark ? 'cloth' : past ? 'past' : under[side] ? 'cloth' : 'wall';
      }
    };
    tell();
    window.addEventListener('scroll', tell, { passive: true });
    return () => {
      window.removeEventListener('scroll', tell);
      delete dataset.left;
      delete dataset.right;
    };
  }, [under]);

  useEffect(() => {
    if (mode === 'still') setUnder({ left: phase !== 'open', right: phase !== 'open' });
  }, [mode, phase]);

  const torn = phase === 'torn' || phase === 'open';
  const phone = size ? size.width / size.height < 0.9 : false;

  const tear = () => (mode === 'still' ? setPhase(phase === 'whole' ? 'torn' : 'open') : show.current?.tear());
  const sew = () => (mode === 'still' ? setPhase('whole') : show.current?.sew());

  return (
    <section className={styles.opening} aria-label="Opening">
      <div ref={scene} className={styles.scene} data-mode={mode} data-phase={phase} data-covered={covered || undefined} data-handed={handed || undefined}>
        <Suspense>
          {size && sound ? (
            <Machine
              run={run}
              sound={sound}
              phone={phone}
              size={size}
              open={torn}
              onMoved={setMoved}
              onReady={() => show.current?.wake()}
            />
          ) : null}
        </Suspense>
        <div className={styles.ground} />
        <canvas ref={canvas} className={styles.cloth} aria-hidden="true" />
        {mode === 'still' && phase !== 'open' ? <ClothStill torn={phase === 'torn'} onShown={() => setHanded(true)} /> : null}
        <div className={styles.letters}>
          <h1 className={styles.headline} data-printed>
            <span>Interface </span>
            <span>motion </span>
            <span>you can </span>
            <span>pick up.</span>
          </h1>
          <p className={styles.line} data-printed>
            Something is moving behind this cloth. Grab it and pull.
          </p>
        </div>
        <div className={styles.actions} data-above>
          <Link href="/components/" className={styles.primary}>Browse components</Link>
          {phase === 'open' ? null : (
            <button type="button" className={styles.action} disabled={phase === 'sewing'} onClick={tear}>Tear it for me</button>
          )}
          {torn ? <button type="button" className={styles.action} onClick={sew}>Sew it up</button> : null}
          {torn && moved ? <button type="button" className={styles.action} onClick={() => run.current?.putBack()}>Put it back</button> : null}
          {torn && calm ? <button type="button" className={styles.action} onClick={() => run.current?.oneMarble()}>Run one marble</button> : null}
          {torn && !calm ? (
            <button
              type="button"
              className={styles.sound}
              aria-pressed={loud}
              aria-label="Sound"
              title={loud ? 'Sound on' : 'Sound off'}
              onClick={() => {
                sound?.turn(!loud);
                setLoud(!loud);
              }}
            >
              <Icon name={loud ? 'loud' : 'mute'} />
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
