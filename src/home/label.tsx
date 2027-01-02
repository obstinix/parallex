'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Tool } from '@/prompts/build.ts';
import { Choice } from '@/ui/choice.tsx';
import { CopyButton } from '@/ui/copy-button.tsx';
import styles from './label.module.css';

export type Side = { id: Tool; name: string; message: string; first: string };
type Facts = { id: string; name: string; version: string; licence: string; dependencies: number; size: string };

const TURN = 300;
const SHORT = 26;

const symbols = {
  tub: 'M3 9l5 27h32l5-27M3 13q5-5 10 0t11 0 11 0 10 0',
  circle: 'M24 4a19 19 0 1 1 0 38 19 19 0 0 1 0-38Z',
  square: 'M5 5h38v37H5Z',
  iron: 'M4 37h40q0-21-19-21H13M4 37q0-11 11-11h27M15 16V9h20',
} as const;

const Symbol = ({ shape, children }: { shape: keyof typeof symbols; children?: string }) => (
  <svg viewBox="0 0 48 46" aria-hidden="true">
    <path d={symbols[shape]} />
    {children ? <text x="24" y={shape === 'tub' ? 31 : 28}>{children}</text> : null}
  </svg>
);

export function Label({ sides, facts }: { sides: Side[]; facts: Facts }) {
  const [tool, setTool] = useState(sides[0]!.id);
  const [shown, setShown] = useState(sides[0]!.id);
  const [long, setLong] = useState(false);
  const [back, setBack] = useState(false);
  const label = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const side = sides.find(({ id }) => id === shown)!;
  const lines = side.message.split('\n');

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const element = label.current!;
    const swap = () => {
      setShown(tool);
      setBack((now) => !now);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();
    const away = element.animate([{ transform: 'rotateY(0) rotateX(0)' }, { transform: 'rotateY(90deg) rotateX(5deg)' }], { duration: TURN, easing: 'cubic-bezier(.5, 0, .9, .5)', fill: 'forwards' });
    let here: Animation | undefined;
    away.onfinish = () => {
      swap();
      away.cancel();
      here = element.animate(
        [
          { transform: 'rotateY(-90deg) rotateX(5deg)' },
          { transform: 'rotateY(13deg) rotateX(-3deg)', offset: 0.5 },
          { transform: 'rotateY(-5deg) rotateX(1deg)', offset: 0.76 },
          { transform: 'rotateY(0) rotateX(0)' },
        ],
        { duration: TURN * 3, easing: 'ease-out' },
      );
    };
    return () => {
      away.cancel();
      here?.cancel();
    };
  }, [tool]);

  return (
    <section className={styles.agent} aria-labelledby="agent">
      <div className={styles.hem} aria-hidden="true" />
      <div className={styles.room}>
        <div className={styles.say}>
          <h2 id="agent">Hand it to your agent.</h2>
          <p>Choose a tool, and the label turns over. This is the prompt for {facts.name}, the one you just opened.</p>
          <Choice legend="Tool" options={sides} value={tool} onChange={setTool} />
          {side.first ? (
            <div className={styles.first}>
              <h3>First, put the file in your project</h3>
              <div>
                <code>{side.first}</code>
                <CopyButton text={side.first} label="Copy the command" />
              </div>
            </div>
          ) : null}
          <p><Link href={`/components/${facts.id}/`}>Your project, your change, your numbers</Link></p>
        </div>
        <div className={styles.hang}>
          <div ref={label} className={styles.label} data-back={back || undefined}>
            <div className={styles.head}>
              <h3>{side.name}</h3>
              <CopyButton wide text={side.message} label="Copy the prompt" />
            </div>
            <pre className={styles.prompt} tabIndex={0} aria-label={`The prompt for ${side.name}`} data-long={long || undefined}>{side.message}</pre>
            {lines.length > SHORT ? (
              <button type="button" className={styles.unroll} aria-expanded={long} onClick={() => setLong(!long)}>
                {long ? 'Roll it up' : 'Unroll the label'}
              </button>
            ) : null}
            <dl className={styles.care}>
              <div><Symbol shape="tub">{facts.version.split('.')[0]!}</Symbol><dt>Version</dt><dd>{facts.version}</dd></div>
              <div><Symbol shape="circle">{facts.licence[0]!}</Symbol><dt>Licence</dt><dd>{facts.licence}</dd></div>
              <div><Symbol shape="square">{String(facts.dependencies)}</Symbol><dt>Dependencies</dt><dd>{facts.dependencies || 'None'}</dd></div>
              <div><Symbol shape="iron" /><dt>Size</dt><dd>{facts.size}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
