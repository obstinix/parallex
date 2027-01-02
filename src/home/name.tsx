'use client';

import { useEffect, useRef, useState } from 'react';
import { createNeedles, type Needles } from '@/forge/needles.ts';
import { shapeOfWord } from '@/forge/shape.ts';
import { pictureOf, save } from '@/forge/take.ts';
import { Button } from '@/ui/button.tsx';
import { useGround } from '@/ui/ground.ts';
import { useNear } from './near.ts';
import styles from './name.module.css';

const SETTINGS = { length: 13, strength: 1, memory: 0.62, heat: 1, loose: 0, fill: 0.9, poles: [] };
const MANY = 5200;
const FEW = 2200;
const WAIT = 260;

const colours = () => {
  const style = getComputedStyle(document.documentElement);
  const of = (name: string) => style.getPropertyValue(name).trim();
  return { ink: of('--ink'), temper: [of('--straw'), of('--bronze'), of('--plum'), of('--peacock'), of('--pale')] };
};

export function Name() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const needles = useRef<Needles | null>(null);
  const near = useNear(root);
  const ground = useGround();
  const [name, setName] = useState('');
  const word = name.trim() || 'Your name';

  useEffect(() => {
    if (!near) return;
    const made = createNeedles(canvas.current!, () => (innerWidth < 760 ? { ...SETTINGS, length: 6.5 } : SETTINGS), colours);
    needles.current = made;
    return () => {
      made.stop();
      needles.current = null;
    };
  }, [near]);

  useEffect(() => {
    if (!near) return;
    const timer = setTimeout(() => void document.fonts.ready.then(() => needles.current?.set(shapeOfWord(word, innerWidth < 760 ? FEW : MANY))), WAIT);
    return () => clearTimeout(timer);
  }, [word, near]);

  useEffect(() => needles.current?.repaint(), [ground, near]);

  return (
    <section ref={root} className={styles.name} aria-labelledby="name">
      <h2 id="name">Your name in filings.</h2>
      <canvas ref={canvas} role="img" aria-label={`${word}, in iron filings`} />
      <div className={styles.ask}>
        <label>
          <span>Type it</span>
          <input type="text" value={name} maxLength={24} autoComplete="off" spellCheck={false} onChange={(event) => setName(event.target.value)} />
        </label>
        <Button onClick={() => needles.current && void pictureOf(needles.current).then((picture) => save(picture, `${word.toLowerCase().replaceAll(/\s+/g, '-')}.png`))}>
          Save the picture
        </Button>
        <p>It is made in your browser. Nothing you type leaves it.</p>
      </div>
    </section>
  );
}
