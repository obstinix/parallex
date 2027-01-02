'use client';

import { type ButtonHTMLAttributes, useEffect, useRef } from 'react';

export function HeatEdge({
  line = 4,
  reach = 64,
  spread = 900,
  cooling = 1.3,
  className = '',
  children,
  ...rest
}: HeatEdgeProps) {
  const root = useRef<HTMLButtonElement>(null);
  const live = useRef({ line, reach, spread, cooling });
  const edge = useRef<ReturnType<typeof createEdge>>(null);

  useEffect(() => {
    live.current = { line, reach, spread, cooling };
    edge.current?.wake();
  }, [line, reach, spread, cooling]);

  useEffect(() => {
    const made = createEdge(root.current!, () => live.current);
    edge.current = made;
    return () => made.stop();
  }, []);

  return (
    <button ref={root} type="button" {...rest} className={`heat-edge ${className}`}>
      <style href="heat-edge" precedence="component">{css}</style>
      <canvas className="heat-edge-rim" aria-hidden="true" />
      <span className="heat-edge-label">{children}</span>
    </button>
  );
}

export type HeatEdgeProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  line?: number;
  reach?: number;
  spread?: number;
  cooling?: number;
};

type Settings = { line: number; reach: number; spread: number; cooling: number };

function createEdge(button: HTMLElement, read: () => Settings) {
  const canvas = button.querySelector('canvas')!;
  const pen = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const outside = 8;
  let places = new Float32Array();
  let heat = new Float32Array();
  let next = new Float32Array();
  let shown = new Float32Array();
  let temper = readTemper(button);
  let gap = 3;
  let pointer: { x: number; y: number } | null = null;
  let wave: { x: number; y: number; far: number } | null = null;
  let focused = false;
  let frame = 0;
  let last = 0;

  function lay() {
    const width = button.offsetWidth;
    const height = button.offsetHeight;
    const ratio = Math.min(2, devicePixelRatio);
    canvas.width = (width + outside * 2) * ratio;
    canvas.height = (height + outside * 2) * ratio;
    pen.setTransform(ratio, 0, 0, ratio, outside * ratio, outside * ratio);
    const inset = read().line / 2;
    const round = Math.min(Number.parseFloat(getComputedStyle(button).borderTopLeftRadius) || 0, height / 2, width / 2) - inset;
    const [w, h, r] = [width - inset * 2, height - inset * 2, Math.max(0.01, round)];
    const straight = [w - 2 * r, h - 2 * r, w - 2 * r, h - 2 * r];
    const bend = (Math.PI / 2) * r;
    const whole = straight.reduce((sum, side) => sum + side + bend, 0);
    const count = Math.max(24, Math.round(whole / 3));
    gap = whole / count;
    places = new Float32Array(count * 2);
    const corners = [[w - r, r], [w - r, h - r], [r, h - r], [r, r]] as const;
    for (let i = 0; i < count; i++) {
      let along = i * gap;
      let side = 0;
      while (side < 3 && along > straight[side]! + bend) along -= straight[side++]! + bend;
      const [cx, cy] = corners[side]!;
      const turn = (side - 1) * (Math.PI / 2) + Math.max(0, along - straight[side]!) / r;
      const back = Math.max(0, straight[side]! - along);
      const way = side * (Math.PI / 2);
      places[i * 2] = inset + cx + Math.cos(turn) * r - Math.cos(way) * back;
      places[i * 2 + 1] = inset + cy + Math.sin(turn) * r - Math.sin(way) * back;
    }
    if (heat.length !== count) {
      heat = new Float32Array(count);
      next = new Float32Array(count);
      shown = new Float32Array(count);
    }
    draw();
  }

  function draw() {
    const { line } = read();
    const count = heat.length;
    pen.clearRect(-outside, -outside, canvas.width, canvas.height);
    pen.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const warm = Math.min(1, heat[i]!);
      const shade = Math.min(3.999, warm * 4);
      const from = Math.floor(shade) * 3;
      const mix = [0, 1, 2].map((c) => Math.round(255 * (temper[from + c]! + (temper[from + c + 3]! - temper[from + c]!) * (shade % 1))));
      const to = (i + 1) % count;
      pen.strokeStyle = `rgb(${mix})`;
      pen.lineWidth = line * (1 + warm * 1.1);
      pen.beginPath();
      pen.moveTo(places[i * 2]!, places[i * 2 + 1]!);
      pen.lineTo(places[to * 2]!, places[to * 2 + 1]!);
      pen.stroke();
    }
  }

  function warm(seconds: number) {
    const { reach, spread, cooling } = read();
    const count = heat.length;
    const steps = Math.min(40, Math.ceil((seconds * spread * 2.4) / (gap * gap)));
    const share = (spread * seconds) / steps / (gap * gap);
    for (let step = 0; step < steps; step++) {
      for (let i = 0; i < count; i++) {
        const before = heat[(i || count) - 1]!;
        const after = heat[i + 1 === count ? 0 : i + 1]!;
        next[i] = heat[i]! + (before + after - 2 * heat[i]!) * Math.min(0.48, share);
      }
      [heat, next] = [next, heat];
    }
    if (wave) wave.far += seconds * 1500;
    let change = 0;
    let farthest = 0;
    for (let i = 0; i < count; i++) {
      const [x, y] = [places[i * 2]!, places[i * 2 + 1]!];
      const near = pointer ? Math.exp(-(((x - pointer.x) ** 2 + (y - pointer.y) ** 2) / reach ** 2)) : 0;
      const wanted = Math.max(near, focused ? 0.42 : 0);
      let now = heat[i]! * Math.exp(-cooling * seconds);
      if (wanted > now) now += (wanted - now) * (1 - Math.exp(-11 * seconds));
      if (wave) {
        const far = Math.hypot(x - wave.x, y - wave.y);
        farthest = Math.max(farthest, far);
        if (far < wave.far && far > wave.far - 60) now = 1;
      }
      change = Math.max(change, Math.abs(now - shown[i]!));
      shown[i] = heat[i] = now;
    }
    if (wave && wave.far > farthest + 60) wave = null;
    return change > seconds * 0.01;
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    let changing = false;
    if (calm.matches) {
      heat.fill(button.matches(':hover') ? 0.3 : focused ? 0.42 : 0);
      wave = null;
    } else changing = warm(seconds) || wave !== null;
    draw();
    frame = changing ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function follow(event: PointerEvent) {
    const box = button.getBoundingClientRect();
    const edge = read().reach * 1.5;
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    const near = x > -edge && y > -edge && x < box.width + edge && y < box.height + edge;
    if (!near && !pointer) return;
    pointer = near ? { x, y } : null;
    wake();
  }

  function press(event: MouseEvent) {
    const box = button.getBoundingClientRect();
    wave = event.detail ? { x: event.clientX - box.left, y: event.clientY - box.top, far: 0 } : { x: box.width / 2, y: box.height / 2, far: 0 };
    wake();
  }

  function focus() {
    focused = button.matches(':focus-visible');
    wake();
  }

  addEventListener('pointermove', follow, { passive: true, signal: quit.signal });
  document.documentElement.addEventListener(
    'pointerleave',
    () => {
      pointer = null;
      wake();
    },
    { signal: quit.signal },
  );
  button.addEventListener('click', press, { signal: quit.signal });
  button.addEventListener('focus', focus, { signal: quit.signal });
  button.addEventListener('blur', focus, { signal: quit.signal });
  button.addEventListener(
    'transitionrun',
    (event) => {
      if (event.target !== button || event.propertyName !== 'color') return;
      temper = readTemper(button);
      draw();
    },
    { signal: quit.signal },
  );
  const resized = new ResizeObserver(lay);
  resized.observe(button);
  lay();

  return {
    wake() {
      lay();
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

function readTemper(root: HTMLElement) {
  const style = getComputedStyle(root);
  const pen = Object.assign(document.createElement('canvas'), { width: 5, height: 1 }).getContext('2d')!;
  const colours = [style.color, '--straw, #c9973a', '--bronze, #9a4f2b', '--plum, #6a2c63', '--peacock, #1d4e9e'];
  colours.forEach((colour, index) => {
    const [name, fallback] = colour.startsWith('--') ? colour.split(', ') : [];
    pen.fillStyle = name ? style.getPropertyValue(name).trim() || fallback! : colour;
    pen.fillRect(index, 0, 1, 1);
  });
  const { data } = pen.getImageData(0, 0, 5, 1);
  return Float32Array.from({ length: 15 }, (_, i) => data[Math.floor(i / 3) * 4 + (i % 3)]! / 255);
}

const css = `
.heat-edge {
  position: relative;
  min-height: 52px;
  padding: 0 28px;
  border: 0;
  border-radius: 99px;
  background: var(--card, #eef0f2);
  color: var(--foreground, #14171c);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: color 10ms, scale 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.heat-edge:active {
  scale: 0.975;
}
.heat-edge:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 6px;
}
.heat-edge:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.heat-edge-rim {
  position: absolute;
  inset: -8px;
  width: calc(100% + 16px);
  height: calc(100% + 16px);
  pointer-events: none;
}
.heat-edge-label {
  position: relative;
}
@media (prefers-reduced-motion: reduce) {
  .heat-edge:active {
    scale: none;
  }
}
`;
