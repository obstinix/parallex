'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createLoom, hem } from '@library/cloth/tearing-cloth/react.tsx';
import { Zip } from '@library/cloth/zip/react.tsx';
import { rates } from '@/bench/transport.tsx';
import { Choice } from '@/ui/choice.tsx';
import { useGround } from '@/ui/ground.ts';
import { Icon } from '@/ui/icons.tsx';
import { densityOf } from '@/ui/density.ts';
import { useNear } from './near.ts';
import styles from './slow.module.css';
import { FRAME, type Point, PULL, record, type Tape } from './tape.ts';

const ROUTE: [Point, Point, Point] = [[0.74, 0.26], [0.6, 0.5], [0.3, 0.86]];
const SHOWN = 92;
const TEMPER = ['--straw', '--bronze', '--plum', '--peacock', '--pale'];

type Loom = NonNullable<ReturnType<typeof createLoom>>;

const valueOf = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function trail(canvas: HTMLCanvasElement, tape: Tape, at: number, ratio: number) {
  const pen = canvas.getContext('2d')!;
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.clearRect(0, 0, canvas.width, canvas.height);
  const spots = tape.frames.slice(0, Math.floor(at) + 1).map(({ spot }) => spot);
  const gaps = tape.frames.map(({ spot }, n) => (n ? Math.hypot(spot[0] - tape.frames[n - 1]!.spot[0], spot[1] - tape.frames[n - 1]!.spot[1]) : 0));
  const fastest = Math.max(...gaps, 1);
  const colours = TEMPER.map(valueOf);
  pen.lineCap = 'round';
  for (const [thick, colour] of [[5, valueOf('--machine')], [1.5, valueOf('--lettering')]] as const) {
    pen.lineWidth = thick;
    pen.strokeStyle = colour;
    pen.beginPath();
    for (const spot of spots) pen.lineTo(...spot);
    pen.stroke();
  }
  spots.forEach((spot, n) => {
    if (gaps[n]! < 0.4) return;
    const [before, after] = [spots[Math.max(0, n - 1)]!, spots[Math.min(spots.length - 1, n + 1)]!];
    const turn = Math.atan2(after[1] - before[1], after[0] - before[0]) + Math.PI / 2;
    const speed = gaps[n]! / fastest;
    const reach = 7 + 15 * speed;
    for (const [thick, colour] of [[6, valueOf('--machine')], [3, colours[Math.min(4, Math.floor(speed * 5))]!]] as const) {
      pen.lineWidth = thick;
      pen.strokeStyle = colour;
      pen.beginPath();
      pen.moveTo(spot[0] - Math.cos(turn) * reach, spot[1] - Math.sin(turn) * reach);
      pen.lineTo(spot[0] + Math.cos(turn) * reach, spot[1] + Math.sin(turn) * reach);
      pen.stroke();
    }
  });
}

function Recording({ open }: { open: boolean }) {
  const room = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLCanvasElement>(null);
  const loom = useRef<Loom | null>(null);
  const tape = useRef<Tape | null>(null);
  const [ready, setReady] = useState(0);
  const [failed, setFailed] = useState(false);
  const [at, setAt] = useState(0);
  const [rate, setRate] = useState<number>(0.1);
  const [playing, setPlaying] = useState(false);
  const ground = useGround();
  const last = (tape.current?.frames.length ?? 1) - 1;
  const now = useRef(0);

  const paint = useCallback((to: number) => {
    const made = tape.current;
    if (!made || !loom.current) return;
    now.current = to;
    const ratio = Math.min(2, devicePixelRatio || 1);
    loom.current.draw(made.frames[Math.round(to)]!.weave, to * FRAME, 1, [0.12, 0.34]);
    trail(over.current!, made, to, ratio);
  }, []);

  useEffect(() => {
    const box = room.current!;
    const [width, height, ratio] = [box.clientWidth, box.clientHeight, densityOf(box.clientWidth, box.clientHeight)];
    let gone = false;
    try {
      loom.current = createLoom(canvas.current!);
    } catch {
      loom.current = null;
    }
    if (!loom.current) return setFailed(true);
    loom.current.fit(width, height, ratio);
    over.current!.width = Math.round(width * ratio);
    over.current!.height = Math.round(height * ratio);
    void document.fonts.ready.then(() => record(width, height, ROUTE, (share) => !gone && setReady(share), () => !gone)).then((made) => {
      if (gone || !made) return;
      tape.current = made;
      const from = matchMedia('(prefers-reduced-motion: reduce)').matches ? 30 : 0;
      setAt(from);
      setReady(2);
      setPlaying(from === 0);
    });
    return () => {
      gone = true;
      loom.current?.dispose();
      loom.current = null;
      tape.current = null;
    };
  }, []);

  useEffect(() => {
    if (!loom.current) return;
    const box = room.current!;
    const [width, height, ratio] = [box.clientWidth, box.clientHeight, densityOf(box.clientWidth, box.clientHeight)];
    const art = document.createElement('canvas');
    art.width = Math.round(width * ratio);
    art.height = Math.round(height * ratio);
    const pen = art.getContext('2d')!;
    pen.scale(ratio, ratio);
    hem(pen, width, height, valueOf('--topstitch'));
    loom.current.wear({ indigo: valueOf('--indigo'), weft: valueOf('--weft'), topstitch: valueOf('--topstitch') }, ground === 'night');
    loom.current.printed(art);
    paint(now.current);
  }, [ground, ready, paint]);

  useEffect(() => paint(at), [at, paint]);

  useEffect(() => {
    if (!playing || !open) return;
    let frame = 0;
    let before = 0;
    const tick = (time: number) => {
      const passed = before ? Math.min(50, time - before) : 0;
      before = time;
      const next = now.current + (passed / FRAME) * rate;
      if (next >= last) {
        setAt(last);
        setPlaying(false);
        return;
      }
      setAt(next);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, open, rate, last]);

  const frames = tape.current?.frames;
  const shown = frames?.[Math.round(at)];
  const far = frames ? frames.slice(1, Math.round(at) + 1).reduce((sum, { spot }, n) => sum + Math.hypot(spot[0] - frames[n]!.spot[0], spot[1] - frames[n]!.spot[1]), 0) : 0;
  const play = () => {
    if (at >= last) {
      now.current = 0;
      setAt(0);
    }
    setPlaying(!playing);
  };
  const step = () => {
    setPlaying(false);
    setAt(at >= last ? 0 : Math.floor(at) + 1);
  };

  return (
    <div className={styles.recording}>
      <div ref={room} className={styles.cloth}>
        <canvas ref={canvas} role="img" aria-label="A recorded tear in denim. The path of one thread is drawn across it, with a mark for every frame." />
        <canvas ref={over} aria-hidden="true" />
        {failed ? <p>This recording needs WebGL, which is turned off here.</p> : null}
      </div>
      <div className={styles.desk}>
        <h2 id="slow">Slow it down.</h2>
        <p>
          This rip took {((PULL * FRAME) / 1000).toFixed(1)} seconds. The line is one thread. Every mark is one frame, so wide gaps are fast.
        </p>
        <div className={styles.keys}>
          <button type="button" aria-label={playing ? 'Pause' : 'Play'} disabled={!shown} onClick={play}>
            <Icon name={playing ? 'pause' : 'play'} filled={!playing} />
          </button>
          <button type="button" aria-label="Step one frame" disabled={!shown} onClick={step}>
            <Icon name="step" />
          </button>
          <Choice legend="Speed" hideLegend options={rates} value={rate as 1} onChange={setRate} />
        </div>
        <input
          type="range"
          aria-label="Frame"
          min={0}
          max={last}
          step={0.1}
          value={at}
          disabled={!shown}
          aria-valuetext={`Frame ${Math.round(at)} of ${last}`}
          onChange={(event) => {
            setPlaying(false);
            setAt(Number(event.target.value));
          }}
        />
        <dl>
          <div><dt>Frame</dt><dd>{Math.round(at)} of {last}</dd></div>
          <div><dt>Thread has moved</dt><dd>{Math.round(far)} px</dd></div>
          <div><dt>Threads torn</dt><dd>{shown ? shown.torn - frames![0]!.torn : 0}</dd></div>
        </dl>
      </div>
    </div>
  );
}

export function Slow() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root, '10% 0px');
  const [open, setOpen] = useState(0);
  const pulled = useRef(0);

  useEffect(() => {
    if (!near) return;
    const look = () => {
      const box = root.current!.getBoundingClientRect();
      const room = box.height - innerHeight;
      const share = Math.min(1, Math.max(0, (-box.top + innerHeight * 0.16) / (room * 0.56 + innerHeight * 0.16)));
      setOpen(Math.max(pulled.current, Math.round(share * 1000) / 10));
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [near]);

  const late = Math.max(0, (open - 52) / 48);

  return (
    <section ref={root} className={styles.slow} aria-labelledby="slow">
      <div className={styles.stay} data-dark>
        <Zip
          label="Zip across the page"
          lying
          spread={50 + 900 * late ** 3}
          tooth={12}
          flow={150 - 105 * late}
          value={open}
          onValueChange={(next) => {
            pulled.current = next;
            setOpen(next);
          }}
        >
          <div className={styles.inside}>{near ? <Recording open={open > SHOWN * 0.6} /> : <h2 id="slow">Slow it down.</h2>}</div>
        </Zip>
        <p className={styles.hint} style={{ opacity: Math.max(0, 1 - open / 14) }} aria-hidden="true">That was quick. Pull the zip.</p>
      </div>
    </section>
  );
}
