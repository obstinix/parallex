'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

export function Zip({
  label,
  children,
  value,
  defaultValue = 0,
  onValueChange,
  lying = false,
  spread = 46,
  tooth = 9,
  flow = 62,
  stiffness = 150,
  damping = 13,
}: ZipProps) {
  const [inner, setInner] = useState(defaultValue);
  const open = value ?? inner;
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ lying, spread, tooth, flow, stiffness, damping });
  const zip = useRef<ReturnType<typeof createZip>>(null);
  const told = useRef(onValueChange);

  useEffect(() => {
    live.current = { lying, spread, tooth, flow, stiffness, damping };
    told.current = onValueChange;
    zip.current?.wake();
  }, [lying, spread, tooth, flow, stiffness, damping, onValueChange]);

  useEffect(() => {
    const made = createZip(root.current!, () => live.current, open, (next) => {
      setInner(next);
      told.current?.(next);
    });
    zip.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => zip.current?.set(open), [open]);

  return (
    <div ref={root} className="zip" data-lying={lying || undefined}>
      <style href="zip" precedence="component">{css}</style>
      <div className="zip-behind" inert={open < 6}>{children}</div>
      <canvas aria-hidden="true" />
      <div
        className="zip-slider"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation={lying ? 'horizontal' : 'vertical'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(open)}
        aria-valuetext={`${Math.round(open)} % open`}
        style={{ '--open': open / 100 } as CSSProperties}
      >
        <svg viewBox="-28 -28 56 96" aria-hidden="true">
          <g className="zip-pull">
            <path d="M-4 2h8l3 14h-14Z" />
            <rect x="-8" y="14" width="16" height="42" rx="7" />
            <rect className="zip-eye" x="-3.5" y="42" width="7" height="8" rx="3.5" />
          </g>
          <path className="zip-body" d="M-15-20q15-7 30 0l-3 30q-12 8-24 0Z" />
          <path className="zip-shine" d="M-9-15q9-3 18 0" />
        </svg>
      </div>
    </div>
  );
}

export type ZipProps = {
  label: string;
  children?: ReactNode;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  lying?: boolean;
  spread?: number;
  tooth?: number;
  flow?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { lying: boolean; spread: number; tooth: number; flow: number; stiffness: number; damping: number };

function createZip(root: HTMLElement, read: () => Settings, start: number, tell: (value: number) => void) {
  const canvas = root.querySelector('canvas')!;
  const slider = root.querySelector<HTMLElement>('.zip-slider')!;
  const brush = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const ends = 30;
  const samples = 48;
  const wide = new Float32Array(samples + 1);
  const pace = new Float32Array(samples + 1);
  let [long, across, ratio] = [0, 0, 1];
  let value = start;
  let at = start;
  let grip: { from: number; value: number; pointer: number } | null = null;
  let swing = 0;
  let swinging = 0;
  let frame = 0;
  let last = 0;
  let cloth: CanvasPattern | string = '';
  let colours = { cloth: '', tape: '', metal: '' };

  const place = (open: number) => ends + ((long - ends * 2) * open) / 100;
  const chance = (seed: number) => {
    const wild = Math.sin(seed * 78.23 + 4.7) * 43758.5453;
    return wild - Math.floor(wild);
  };

  function weave(colour: string) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 120;
    const pen = tile.getContext('2d')!;
    pen.fillStyle = colour;
    pen.fillRect(0, 0, 120, 120);
    for (let y = 0; y < 120; y += 3) {
      for (let x = 0; x < 120; x += 3) {
        const over = (x / 3 + y / 3) % 2 === 0;
        pen.fillStyle = over ? `rgb(255 255 240 / ${(0.05 + chance(x * 7 + y) * 0.06).toFixed(3)})` : `rgb(0 10 0 / ${(0.07 + chance(x + y * 9) * 0.07).toFixed(3)})`;
        pen.fillRect(x, y, over ? 3 : 2.4, over ? 2.4 : 3);
      }
    }
    return brush.createPattern(tile, 'repeat')!;
  }

  function wanted(index: number) {
    const { spread, flow } = read();
    const here = (index / samples) * long;
    const gone = place(at) - here;
    if (gone <= 0) return 0;
    const room = across * 0.5 * (spread / 50);
    return room * (1 - Math.exp(-gone / (flow * 2.4))) * Math.min(1, 0.35 + gone / long + at / 160);
  }

  const halfAt = (s: number) => {
    const u = Math.min(samples - 0.001, Math.max(0, (s / long) * samples));
    const index = Math.floor(u);
    return s >= place(at) ? 0 : Math.max(0, wide[index]! + (wide[index + 1]! - wide[index]!) * (u - index));
  };

  function panel(side: number) {
    const middle = across / 2;
    const tip = place(at);
    const outer = middle + side * (middle + 20);
    const edge = new Path2D();
    edge.moveTo(0, middle + side * halfAt(0));
    for (let s = 0; s < tip; s += 7) edge.lineTo(s, middle + side * halfAt(s));
    edge.lineTo(tip, middle);
    edge.lineTo(long, middle);
    const shape = new Path2D(edge);
    shape.lineTo(long, outer);
    shape.lineTo(0, outer);
    shape.closePath();

    brush.save();
    brush.shadowColor = 'rgb(0 8 4 / 0.5)';
    brush.shadowBlur = 22 * ratio;
    brush.shadowOffsetY = 5 * ratio;
    brush.fillStyle = cloth;
    brush.fill(shape);
    brush.restore();

    brush.save();
    brush.clip(shape);
    brush.lineCap = 'round';
    for (let fold = 1; fold < 9; fold++) {
      const share = fold / 9;
      const strength = Math.min(1, (at / 100) * 2.4 + 0.12);
      brush.strokeStyle = fold % 2 ? `rgb(0 12 4 / ${(0.2 * strength * (1 - share * 0.6)).toFixed(3)})` : `rgb(255 255 235 / ${(0.13 * strength * (1 - share * 0.5)).toFixed(3)})`;
      brush.lineWidth = 12 + share * 26;
      brush.filter = `blur(${5 * ratio}px)`;
      brush.beginPath();
      for (let s = -10; s < tip + 90; s += 12) {
        const half = halfAt(Math.max(0, s));
        const reach = Math.max(0, 1 - Math.max(0, s - tip) / 90);
        const y = middle + side * (half + (across / 2 - half) * share * (0.5 + 0.5 * reach) + 14 + Math.sin(s * 0.017 + fold * 1.9) * 5);
        if (s < 0) brush.moveTo(s, y);
        else brush.lineTo(s, y);
      }
      brush.stroke();
    }
    brush.filter = 'none';
    brush.restore();

    brush.strokeStyle = colours.tape;
    brush.lineWidth = 21;
    brush.lineJoin = 'round';
    brush.save();
    brush.clip(shape);
    brush.stroke(edge);
    brush.lineWidth = 1.6;
    brush.setLineDash([7, 4]);
    brush.strokeStyle = 'rgb(255 255 240 / 0.5)';
    brush.translate(0, side * 15);
    brush.stroke(edge);
    brush.setLineDash([]);
    brush.restore();
  }

  function teeth() {
    const { tooth } = read();
    const middle = across / 2;
    const tip = place(at);
    const number = Math.floor((long - 12) / tooth);
    for (const side of [-1, 1]) {
      for (let n = 0; n < number; n++) {
        const s = 8 + (n + (side < 0 ? 0 : 0.5)) * tooth;
        const half = halfAt(s);
        const slope = s < tip ? (halfAt(s + 3) - halfAt(Math.max(0, s - 3))) / 6 : 0;
        const apart = s < tip ? 1 : 0;
        brush.save();
        brush.translate(s, middle + side * (half + (apart ? 2 : -1)));
        brush.rotate(Math.atan(slope) * side);
        brush.fillStyle = 'rgb(0 0 0 / 0.34)';
        brush.fillRect(-tooth * 0.24, side * 1.5 - 5.5 + 1.6, tooth * 0.56, 11);
        brush.fillStyle = colours.metal;
        brush.beginPath();
        brush.roundRect(-tooth * 0.28, side * 1.5 - 5.5, tooth * 0.56, 11, 1.6);
        brush.fill();
        brush.fillStyle = 'rgb(255 255 255 / 0.42)';
        brush.fillRect(-tooth * 0.28, side * 1.5 - 5.5, tooth * 0.16, 11);
        brush.restore();
      }
    }
  }

  function draw() {
    if (!long) return;
    const { lying } = read();
    brush.setTransform(1, 0, 0, 1, 0, 0);
    brush.clearRect(0, 0, canvas.width, canvas.height);
    if (lying) brush.setTransform(ratio, 0, 0, ratio, 0, 0);
    else brush.setTransform(0, ratio, ratio, 0, 0, 0);
    panel(-1);
    panel(1);
    teeth();
    slider.style.setProperty('--at', `${place(at).toFixed(1)}px`);
    slider.style.setProperty('--swing', `${swing.toFixed(2)}deg`);
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    const before = at;
    at = calm.matches ? value : at + (value - at) * (1 - Math.exp(-(grip ? 40 : 13) * seconds));
    let still = Math.abs(value - at) < 0.02;
    if (still) at = value;
    for (let index = 0; index <= samples; index++) {
      const goal = wanted(index);
      const give = 0.55 + 0.45 * (index / samples);
      pace[index] = pace[index]! + ((goal - wide[index]!) * stiffness * give - pace[index]! * damping * 0.8) * seconds;
      wide[index] = wide[index]! + pace[index]! * seconds;
      if (calm.matches) [wide[index], pace[index]] = [goal, 0];
      else if (Math.abs(goal - wide[index]!) > 0.15 || Math.abs(pace[index]!) > 1.5) still = false;
    }
    const pushed = (at - before) / Math.max(seconds, 0.004);
    swinging += (-swing * 130 - swinging * 7 - pushed * 9) * seconds;
    swing = calm.matches ? 0 : Math.max(-74, Math.min(74, swing + swinging * seconds));
    if (!calm.matches && (Math.abs(swing) > 0.3 || Math.abs(swinging) > 3)) still = false;
    if (still) [swing, swinging] = [0, 0];
    draw();
    frame = still ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function choose(next: number) {
    const clean = Math.min(100, Math.max(0, next));
    if (clean === value) return;
    value = clean;
    tell(value);
    wake();
  }

  function fit() {
    const { lying } = read();
    const [w, h] = [root.clientWidth, root.clientHeight];
    [long, across, ratio] = [lying ? w : h, lying ? h : w, Math.min(2, devicePixelRatio || 1)];
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const style = getComputedStyle(root);
    const of = (name: string) => style.getPropertyValue(name).trim();
    colours = { cloth: of('--cloth'), tape: of('--tape'), metal: of('--metal') };
    cloth = weave(colours.cloth);
    for (let index = 0; index <= samples; index++) wide[index] = wanted(index);
    draw();
  }

  const on = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
    slider.addEventListener(type, run, { signal: quit.signal });
  const spot = (event: PointerEvent) => (read().lying ? event.clientX : event.clientY);
  on('pointerdown', (event) => {
    if (event.button !== 0) return;
    slider.setPointerCapture(event.pointerId);
    slider.toggleAttribute('data-held', true);
    grip = { from: spot(event), value, pointer: event.pointerId };
  });
  on('pointermove', (event) => {
    if (!grip || event.pointerId !== grip.pointer) return;
    choose(grip.value + ((spot(event) - grip.from) / (long - ends * 2)) * 100);
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    on(type, () => {
      grip = null;
      slider.toggleAttribute('data-held', false);
    });
  }
  on('keydown', (event) => {
    const keys: Record<string, number> = {
      ArrowDown: value + 5,
      ArrowRight: value + 5,
      ArrowUp: value - 5,
      ArrowLeft: value - 5,
      PageDown: value + 20,
      PageUp: value - 20,
      Home: 0,
      End: 100,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
  });
  const resized = new ResizeObserver(fit);
  resized.observe(root);

  return {
    wake,
    set(next: number) {
      if (grip || next === value) return;
      value = Math.min(100, Math.max(0, next));
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.zip {
  --cloth: #74835a;
  --tape: #39452f;
  --metal: #d8b25c;
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.zip-behind,
.zip canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.zip canvas {
  pointer-events: none;
}
.zip-slider {
  position: absolute;
  top: var(--at, 0);
  left: 50%;
  width: 64px;
  height: 104px;
  margin: -32px;
  cursor: grab;
  touch-action: none;
}
.zip[data-lying] .zip-slider {
  top: 50%;
  left: var(--at, 0);
}
.zip-slider[data-held] {
  cursor: grabbing;
}
.zip-slider:focus-visible {
  outline: 2px solid #eef0f2;
  outline-offset: -3px;
  border-radius: 14px;
}
.zip-slider svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  fill: var(--metal);
  filter: drop-shadow(0 3px 3px rgb(0 0 0 / 0.4));
}
.zip[data-lying] .zip-slider svg {
  rotate: -90deg;
  transform-origin: 50% 32px;
}
.zip-pull {
  rotate: var(--swing, 0deg);
}
.zip-body {
  stroke: rgb(0 0 0 / 0.28);
  stroke-width: 1.5;
}
.zip-eye {
  fill: rgb(0 0 0 / 0.5);
}
.zip-shine {
  fill: none;
  stroke: rgb(255 255 255 / 0.7);
  stroke-linecap: round;
  stroke-width: 3;
}
.zip-pull {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .zip-slider:hover .zip-pull {
    scale: 1.1;
  }
}
.zip-slider:active .zip-pull {
  scale: 0.92 1.16;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .zip-pull {
    transition: none;
  }
}
`;
