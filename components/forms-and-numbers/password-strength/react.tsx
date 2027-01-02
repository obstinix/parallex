'use client';

import { useEffect, useRef, useState } from 'react';

export function PasswordStrength({
  label,
  onRate,
  bits = 3,
  gravity = 2400,
  bounce = 0.24,
  wide = 7,
}: PasswordStrengthProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ bits, gravity, bounce, wide });
  const told = useRef(onRate);
  const wall = useRef<ReturnType<typeof createWall>>(null);
  const [shown, setShown] = useState(false);
  const [said, setSaid] = useState(rate('').says);

  useEffect(() => {
    live.current = { bits, gravity, bounce, wide };
    told.current = onRate;
    wall.current?.build();
  });

  useEffect(() => {
    const made = createWall(root.current!, () => live.current, (rating) => {
      setSaid(rating.says);
      told.current?.(rating);
    });
    wall.current = made;
    return () => made.stop();
  }, []);

  return (
    <div ref={root} className="wall">
      <style href="password-strength" precedence="component">{css}</style>
      <canvas aria-hidden="true" />
      <div className="wall-field">
        <input type={shown ? 'text' : 'password'} aria-label={label} placeholder={label} autoComplete="new-password" autoCapitalize="off" spellCheck={false} />
        <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)}>{shown ? 'Hide' : 'Show'}</button>
      </div>
      <p className="wall-says" role="status">{said}</p>
    </div>
  );
}

export type Rating = { bits: number; says: string };

export type PasswordStrengthProps = {
  label: string;
  onRate?: (rating: Rating) => void;
  bits?: number;
  gravity?: number;
  bounce?: number;
  wide?: number;
};

type Settings = { bits: number; gravity: number; bounce: number; wide: number };
type Brick = { column: number; row: number; y: number; speed: number; wait: number; tint: number; gone: number; landed: boolean };

const known = ['password', 'passwort', 'qwerty', 'letmein', 'welcome', 'iloveyou', 'dragon', 'monkey', 'admin', 'login', 'football', 'sunshine', 'princess', 'summer', 'winter', 'piet', 'milo', 'ines'];

function rate(text: string): Rating {
  if (!text) return { bits: 0, says: 'No wall yet.' };
  const plain = text.toLowerCase().replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!]/g, 'i').replace(/0/g, 'o').replace(/[$5]/g, 's');
  let kinds = 0;
  if (/[a-z]/.test(text)) kinds += 26;
  if (/[A-Z]/.test(text)) kinds += 26;
  if (/\d/.test(text)) kinds += 10;
  if (/[^a-zA-Z\d]/.test(text)) kinds += 33;
  let letters = 0;
  for (let i = 0; i < text.length; i++) {
    const step = i ? text.charCodeAt(i) - text.charCodeAt(i - 1) : 9;
    const before = i > 1 ? text.charCodeAt(i - 1) - text.charCodeAt(i - 2) : 9;
    letters += step === 0 || (Math.abs(step) === 1 && step === before) ? 0.2 : text.slice(0, i).includes(text.slice(i, i + 3)) && text.length - i > 2 ? 0.35 : 1;
  }
  for (const word of known) if (plain.includes(word)) letters -= word.length * 0.85;
  const bits = Math.max(1, letters * Math.log2(kinds));
  const seconds = 2 ** (bits - 1) / 1e10;
  const spans: [number, string][] = [[0.001, 'A computer steps over it.'], [1, 'Less than a second.'], [60, 'Under a minute. Put the kettle on.'], [3600, 'Under an hour.'], [86400, 'A day at most.'], [2.6e6, 'A few weeks.'], [3.2e7, 'Some months.'], [3.2e9, 'Years. Nobody has that much time.'], [3.2e13, 'Longer than there have been computers.']];
  return { bits, says: spans.find(([most]) => seconds < most)?.[1] ?? 'Longer than there has been Wednesday.' };
}

function createWall(root: HTMLElement, read: () => Settings, told: (rating: Rating) => void) {
  const canvas = root.querySelector('canvas')!;
  const input = root.querySelector('input')!;
  const brush = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  let bricks: Brick[] = [];
  let paints: string[] = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;

  const sizes = () => {
    const across = Math.round(read().wide);
    const long = width / across;
    return { across, long, tall: long * 0.4 };
  };

  function paint() {
    const style = getComputedStyle(root);
    const pick = (name: string, other: string) => style.getPropertyValue(name).trim() || other;
    paints = [pick('--brick', '#b0563a'), pick('--brick-dark', '#964429'), pick('--brick-light', '#c46a4b')];
  }

  function show() {
    const { long, tall } = sizes();
    const gap = Math.max(2, long * 0.045);
    brush.clearRect(0, 0, width, height);
    for (const { column, row, y, tint, gone, wait } of bricks) {
      if (wait > 0) continue;
      const left = column * long - (row % 2 ? long / 2 : 0);
      const x = Math.max(0, left);
      const wide = Math.min(width, left + long) - x - gap;
      if (wide <= 1) continue;
      brush.globalAlpha = 1 - gone;
      brush.fillStyle = paints[tint]!;
      brush.fillRect(x + gap / 2, height - y - tall + gap / 2, wide, tall - gap);
    }
    brush.globalAlpha = 1;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { gravity, bounce } = read();
    const { tall } = sizes();
    let busy = false;
    for (const brick of bricks) {
      if (brick.gone) {
        brick.gone = Math.min(1, brick.gone + seconds * 7);
        busy = true;
        continue;
      }
      if (brick.wait > 0) {
        brick.wait -= seconds;
        busy = true;
        continue;
      }
      if (brick.landed) continue;
      busy = true;
      const floor = brick.row * tall;
      brick.speed -= gravity * seconds;
      brick.y += brick.speed * seconds;
      if (brick.y > floor) continue;
      brick.y = floor;
      if (brick.speed > -130) Object.assign(brick, { landed: true, speed: 0 });
      else brick.speed *= -bounce;
    }
    bricks = bricks.filter(({ gone }) => gone < 1);
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function spots(count: number) {
    const { across } = sizes();
    const found: [number, number][] = [];
    for (let row = 0; found.length < count; row++) {
      const slots = row % 2 ? across + 1 : across;
      const order = Array.from({ length: slots }, (_, column) => column).sort((a, b) => ((a + row) % 2) - ((b + row) % 2) || (row % 2 ? b - a : a - b));
      for (const column of order) if (found.length < count) found.push([column, row]);
    }
    return found;
  }

  function build() {
    if (!width) return;
    const rating = rate(input.value);
    const { tall } = sizes();
    const most = Math.floor(height / tall) * sizes().across;
    const count = Math.min(most, Math.round(rating.bits / read().bits));
    const standing = bricks.filter(({ gone }) => !gone);
    for (const brick of standing.slice(count)) brick.gone = 0.01;
    const places = spots(count);
    for (let index = standing.length; index < count; index++) {
      const [column, row] = places[index]!;
      const landed = calm.matches;
      bricks.push({ column, row, y: landed ? row * tall : height + tall, speed: 0, wait: landed ? 0 : (index - standing.length) * 0.05, tint: (column * 7 + row * 5) % 3, gone: 0, landed });
    }
    if (calm.matches) bricks = bricks.filter(({ gone }) => !gone);
    show();
    wake();
  }

  function lay() {
    const sharp = Math.min(2, devicePixelRatio || 1);
    [width, height] = [canvas.clientWidth, canvas.clientHeight];
    canvas.width = Math.round(width * sharp);
    canvas.height = Math.round(height * sharp);
    brush.setTransform(sharp, 0, 0, sharp, 0, 0);
    const { tall } = sizes();
    for (const brick of bricks) if (brick.landed) brick.y = brick.row * tall;
    show();
    build();
  }

  input.addEventListener('input', () => {
    told(rate(input.value));
    build();
  }, { signal: quit.signal });
  root.addEventListener('transitionrun', () => {
    paint();
    show();
  }, { signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(canvas);
  paint();

  return {
    build,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.wall {
  width: 100%;
  color: var(--foreground, #14171c);
  transition: color 1ms;
}
.wall canvas {
  display: block;
  width: 100%;
  height: 230px;
}
.wall-field {
  display: flex;
  gap: 8px;
  padding: 7px;
  background: var(--card, #eef0f2);
}
.wall-field input {
  flex: 1;
  min-width: 0;
  height: 52px;
  padding: 0 16px;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 21px;
  outline: none;
}
.wall-field input::placeholder {
  color: var(--slate, #4c545e);
  opacity: 1;
}
.wall-field:has(input:focus-visible) {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 2px;
}
.wall-field button {
  min-width: 76px;
  border: 0;
  border-radius: 99px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}
.wall-field button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.wall-says {
  margin: 16px 0 0;
  min-height: 1.3em;
  font-size: 20px;
  line-height: 1.3;
}
`;
