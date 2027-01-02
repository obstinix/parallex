'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { shapeOfWord } from '@/forge/shape.ts';
import { site } from '@/site.ts';
import { Button } from '@/ui/button.tsx';
import { useGround } from '@/ui/ground.ts';
import styles from './footer.module.css';
import { createHeap, type Heap } from './heap.ts';
import { listenForShaking, useLoose } from './loose.ts';
import { useNear } from './near.ts';

const LEAST = 760;
const ROOM = 3300;
const MOST_THREADS = 260;

const columns = [
  { name: 'Take', links: [['/components/', 'All components'], ['/tray/', 'Tray'], ['/field/', 'The iron filings']] },
  { name: 'Read', links: [['/llms.txt', 'Plain text for machines'], [`${site.repository}#readme`, 'Read me'], ['/license/', 'License']] },
  { name: 'Code', links: [[site.repository, 'GitHub'], [`${site.repository}/issues`, 'Say what is broken'], ['/r/registry.json', 'Registry']] },
] as const;

export function Footer({ version }: { version: string }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const heap = useRef<Heap | null>(null);
  const near = useNear(root);
  const ground = useGround();
  const loose = useLoose();
  const [flat, setFlat] = useState(false);
  const before = useRef(loose);

  useEffect(listenForShaking, []);

  useEffect(() => {
    before.current = loose;
  }, [loose]);

  useEffect(() => {
    if (!near) return;
    const made = createHeap(canvas.current!);
    heap.current = made;
    const { slivers, threads } = before.current;
    const many = Math.min(ROOM, LEAST + slivers + threads);
    void document.fonts.ready.then(() => heap.current === made && made.pour(shapeOfWord(site.name, many), Math.sqrt(many / ROOM), Math.min(MOST_THREADS, threads)));
    return () => {
      made.stop();
      heap.current = null;
    };
  }, [near]);

  useEffect(() => {
    const style = getComputedStyle(document.documentElement);
    const of = (name: string) => style.getPropertyValue(name).trim();
    heap.current?.wear({ ink: of('--ink'), temper: ['--straw', '--bronze', '--plum', '--peacock', '--pale'].map(of), threads: [of('--marble-blue'), of('--topstitch'), of('--signal')] });
  }, [ground, near]);

  const sweep = () => {
    heap.current?.sweep(!flat);
    setFlat(!flat);
  };

  return (
    <footer ref={root} className={styles.footer} aria-labelledby="footer">
      <h2 id="footer" className="visually-hidden">{site.name}</h2>
      <div className={styles.top}>
        {columns.map(({ name, links }) => (
          <nav key={name} aria-label={name}>
            <h3>{name}</h3>
            <ul>
              {links.map(([href, text]) => (
                <li key={href}>
                  {href.startsWith('/') && href.endsWith('/') ? <Link href={href}>{text}</Link> : <a href={href}>{text}</a>}
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className={styles.made}>
          <p>Built by <a href={site.authorUrl}>{site.author}</a>.</p>
          <p>
            Version {version}. <Link href="/license/">Components are free to use. The design is not.</Link>
          </p>
        </div>
      </div>
      <div className={styles.say}>
        <p>
          {loose.slivers || loose.threads
            ? `You shook ${loose.slivers.toLocaleString('en')} slivers loose on this visit${loose.threads ? `, and tore ${loose.threads.toLocaleString('en')} threads` : ''}. They ended up here.`
            : 'Whatever you shake loose on this visit ends up here.'}
        </p>
        <Button onClick={sweep}>{flat ? 'Heap it up again' : 'Sweep it level'}</Button>
      </div>
      <canvas ref={canvas} className={styles.heap} aria-hidden="true" />
    </footer>
  );
}
