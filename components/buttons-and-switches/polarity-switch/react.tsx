'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react';

export function PolaritySwitch({
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  size = 96,
  reach = 150,
  spacing = 7,
  stiffness = 320,
  damping = 25,
}: PolaritySwitchProps) {
  const [inner, setInner] = useState(defaultChecked);
  const on = checked ?? inner;
  const root = useRef<HTMLSpanElement>(null);
  const motor = useRef<ReturnType<typeof createMotor>>(null);
  const handled = useRef(false);

  useEffect(() => {
    const made = createMotor(root.current!);
    motor.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => {
    motor.current?.tune({ reach, spacing, stiffness, damping });
  }, [reach, spacing, stiffness, damping, size]);

  useEffect(() => {
    motor.current?.goTo(on ? 1 : 0);
  }, [on]);

  const flip = (next: boolean) => {
    if (next !== on) {
      if (checked === undefined) setInner(next);
      onCheckedChange?.(next);
    }
    motor.current?.goTo(next ? 1 : 0);
  };

  const release = (event: PointerEvent<HTMLButtonElement>) => {
    const landed = motor.current?.letGo(event.clientX);
    if (landed === undefined) return;
    handled.current = true;
    flip(landed === 'tap' ? !on : landed > 0.5);
  };

  const click = (event: MouseEvent<HTMLButtonElement>) => {
    if (event.detail === 0 || !handled.current) flip(!on);
    handled.current = false;
  };

  const press = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowRight') flip(true);
    else if (event.key === 'ArrowLeft') flip(false);
  };

  return (
    <span
      ref={root}
      className="polarity"
      style={{ '--size': typeof size === 'number' ? `${size}px` : size } as CSSProperties}
    >
      <style href="polarity-switch" precedence="component">{css}</style>
      <canvas className="polarity-filings" aria-hidden="true" />
      <button
        type="button"
        role="switch"
        className="polarity-track"
        aria-checked={on}
        aria-label={label}
        disabled={disabled}
        onPointerDown={(event) => motor.current?.grab(event.nativeEvent)}
        onPointerMove={(event) => motor.current?.drag(event.clientX)}
        onPointerUp={release}
        onPointerCancel={() => motor.current?.letGo()}
        onClick={click}
        onKeyDown={press}
      >
        <span className="polarity-knob">
          <span className="polarity-sign" />
        </span>
      </button>
    </span>
  );
}

export type PolaritySwitchProps = {
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  size?: number | string;
  reach?: number;
  spacing?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { reach: number; spacing: number; stiffness: number; damping: number };
type Sliver = { x: number; y: number; edge: number; angle: number; turn: number; aside: number; heat: number; lag: number };

const levels = 8;

function createMotor(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('.polarity-track')!;
  const knob = root.querySelector<HTMLElement>('.polarity-knob')!;
  const canvas = root.querySelector('canvas')!;
  const pen = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  let settings: Settings = { reach: 0, spacing: 7, stiffness: 320, damping: 25 };
  let extent = 0;
  let slivers: Sliver[] = [];
  let palette: string[] = [];
  let goal = 0;
  let travel = 0;
  let speed = 0;
  let held: { from: number; at: number; moved: boolean } | null = null;
  let frame = 0;
  let last = 0;

  const room = () => track.clientWidth * 0.952 - knob.offsetWidth;

  function lay() {
    if (!track.offsetWidth) return;
    const ratio = Math.min(devicePixelRatio, 2);
    const { spacing } = settings;
    const box = track.getBoundingClientRect();
    const spare = Math.min(box.left, document.documentElement.clientWidth - box.right);
    extent = Math.max(0, Math.min(settings.reach, Math.floor(spare)));
    root.style.setProperty('--reach', String(extent));
    const width = track.offsetWidth + extent * 2;
    const height = track.offsetHeight + extent * 2;
    canvas.width = extent ? width * ratio : 0;
    canvas.height = extent ? height * ratio : 0;
    pen.scale(ratio, ratio);
    const arriving = slivers.length === 0;
    slivers = [];
    for (let y = spacing / 2; extent && y < height; y += spacing) {
      for (let x = spacing / 2; x < width; x += spacing) {
        const place = { x: x + (Math.random() - 0.5) * spacing, y: y + (Math.random() - 0.5) * spacing };
        const away = distanceToTrack(place);
        if (away < 3 || away > extent) continue;
        slivers.push({
          ...place,
          edge: 1 - away / extent,
          angle: Math.random() * 6.28,
          turn: 0,
          aside: 0,
          heat: 0,
          lag: 0.6 + Math.random() * 0.8,
        });
      }
    }
    palette = readPalette(root);
    drawFilings(0, !arriving || calm.matches);
    wake();
  }

  function distanceToTrack({ x, y }: { x: number; y: number }) {
    const half = track.offsetHeight / 2;
    const flat = track.offsetWidth / 2 - half;
    const dx = Math.abs(x - extent - track.offsetWidth / 2);
    const dy = y - extent - half;
    return Math.hypot(Math.max(dx - flat, 0), dy) - half;
  }

  function moveKnob(seconds: number) {
    if (held) return;
    if (calm.matches) {
      travel = goal;
      speed = 0;
      return;
    }
    speed += ((goal - travel) * settings.stiffness - speed * settings.damping) * seconds;
    travel += speed * seconds;
  }

  function showKnob() {
    const stop = Math.min(1, Math.max(0, travel));
    const squash = 1 - Math.min(0.12, Math.abs(travel - stop) * 1.4);
    knob.style.transformOrigin = travel > 1 ? 'right' : 'left';
    knob.style.transform = `translateX(${stop * room()}px) scaleX(${squash})`;
    root.style.setProperty('--travel', String(stop));
  }

  function drawFilings(seconds: number, settled = calm.matches) {
    const half = track.offsetHeight / 2;
    const north = extent + half + travel * (track.offsetWidth - half * 2);
    const south = extent + half + (1 - travel) * (track.offsetWidth - half * 2);
    const middle = extent + half;
    const paths: Path2D[] = [];
    let busy = false;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.lineCap = 'round';
    for (const sliver of slivers) {
      const a = (sliver.x - north) ** 2 + (sliver.y - middle) ** 2 + 30;
      const b = (sliver.x - south) ** 2 + (sliver.y - middle) ** 2 + 30;
      const fx = ((sliver.x - north) / a - (sliver.x - south) / b) * half + 0.05;
      const fy = ((sliver.y - middle) / a - (sliver.y - middle) / b) * half;
      const force = Math.hypot(fx, fy);
      const pull = 1 - Math.exp(-force * 1.9);
      const stream = (Math.atan2(sliver.y - middle, sliver.x - north) - Math.atan2(sliver.y - middle, sliver.x - south)) * half;
      const strand = (half * Math.PI) / 18 / 2 ** Math.max(0, Math.floor(Math.log2((half * 0.12) / (force * settings.spacing))));
      const aside = ((Math.round(stream / strand) - stream / strand) * strand * 0.84) / force;
      const away = Math.atan2(fy, fx) - sliver.angle;
      const off = Math.atan2(Math.sin(away), Math.cos(away));
      if (settled) {
        sliver.angle += off;
        sliver.aside = aside;
      } else {
        sliver.turn += (off * (30 + 250 * pull) * sliver.lag - sliver.turn * 13) * seconds;
        sliver.angle += sliver.turn * seconds;
        sliver.aside += (aside - sliver.aside) * Math.min(1, seconds * 11);
        sliver.heat = Math.max(sliver.heat * 0.21 ** seconds, Math.min(1, Math.abs(sliver.turn) * 0.05 * pull));
        busy ||= Math.abs(sliver.turn) > 0.02 || sliver.heat > 0.02;
      }
      const length = (1 + half * 0.15 * pull) * Math.sqrt(sliver.edge);
      const x = sliver.x - (fy / force) * sliver.aside;
      const y = sliver.y + (fx / force) * sliver.aside;
      const along = Math.cos(sliver.angle) * length;
      const down = Math.sin(sliver.angle) * length;
      const level = Math.round(pull * Math.min(1, sliver.edge * 2) * (levels - 1));
      const path = (paths[Math.round(sliver.heat * (palette.length - 1)) * levels + level] ??= new Path2D());
      path.moveTo(x - along, y - down);
      path.lineTo(x + along, y + down);
    }
    paths.forEach((path, index) => {
      const strength = (index % levels) / (levels - 1);
      pen.globalAlpha = 0.14 + 0.84 * strength;
      pen.lineWidth = 0.6 + 1.3 * strength;
      pen.strokeStyle = palette[Math.floor(index / levels)]!;
      pen.stroke(path);
    });
    return busy;
  }

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 0.032);
    last = now;
    moveKnob(seconds);
    showKnob();
    const busy = drawFilings(seconds);
    const moving = held !== null || Math.abs(goal - travel) > 0.0005 || Math.abs(speed) > 0.001;
    frame = busy || moving ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const repaint = () => {
    palette = readPalette(root);
    wake();
  };
  const resized = new ResizeObserver(lay);
  resized.observe(track);
  window.addEventListener('resize', lay);
  root.addEventListener('transitionrun', repaint);

  return {
    tune(next: Settings) {
      const relay = next.reach !== settings.reach || next.spacing !== settings.spacing;
      settings = next;
      if (relay) lay();
    },
    goTo(next: number) {
      goal = next;
      wake();
    },
    grab(event: globalThis.PointerEvent) {
      if (event.button !== 0) return;
      track.setPointerCapture(event.pointerId);
      held = { from: event.clientX - travel * room(), at: performance.now(), moved: false };
      speed = 0;
      wake();
    },
    drag(x: number) {
      if (!held) return;
      const next = Math.min(1, Math.max(0, (x - held.from) / room()));
      if (Math.abs(next - goal) > 0.03) held.moved = true;
      const now = performance.now();
      const passed = Math.max(now - held.at, 8) / 1000;
      speed += ((next - travel) / passed - speed) * 0.5;
      travel = next;
      held.at = now;
    },
    letGo(x?: number) {
      if (!held) return undefined;
      const { moved } = held;
      held = null;
      wake();
      if (x === undefined) return goal;
      return moved ? travel + speed * 0.12 : ('tap' as const);
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      window.removeEventListener('resize', lay);
      root.removeEventListener('transitionrun', repaint);
    },
  };
}

function readPalette(root: HTMLElement) {
  const style = getComputedStyle(root);
  const strip = Object.assign(document.createElement('canvas'), { width: 32, height: 1 });
  const pen = strip.getContext('2d')!;
  const shades = pen.createLinearGradient(0, 0, 32, 0);
  const temper = [
    style.color,
    style.getPropertyValue('--straw') || '#c9973a',
    style.getPropertyValue('--bronze') || '#9a4f2b',
    style.getPropertyValue('--plum') || '#6a2c63',
    style.getPropertyValue('--peacock') || '#1d4e9e',
  ];
  temper.forEach((colour, index) => shades.addColorStop(index / (temper.length - 1), colour.trim()));
  pen.fillStyle = shades;
  pen.fillRect(0, 0, 32, 1);
  const { data } = pen.getImageData(0, 0, 32, 1);
  return Array.from({ length: 32 }, (_, i) => `rgb(${data[i * 4]} ${data[i * 4 + 1]} ${data[i * 4 + 2]})`);
}

const css = `
.polarity {
  --reach: 0;
  --filing: var(--foreground, #14171c);
  position: relative;
  display: inline-block;
  color: var(--filing);
  transition: color 1ms;
}
.polarity-filings {
  position: absolute;
  inset: calc(var(--reach) * -1px);
  width: calc(100% + var(--reach) * 2px);
  height: calc(100% + var(--reach) * 2px);
  pointer-events: none;
}
.polarity-track {
  position: relative;
  display: block;
  height: var(--size);
  aspect-ratio: 2.1;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--card, #eef0f2);
  box-shadow: inset 0 0 0 1px var(--border, #b4bbc3);
  cursor: pointer;
  touch-action: pan-y;
}
.polarity-track:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.polarity-track:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}
.polarity-knob {
  position: absolute;
  inset-block: 5%;
  left: 2.4%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--filing);
}
.polarity-sign,
.polarity-sign::after {
  position: absolute;
  inset: 46.5% 30%;
  border-radius: 99px;
  background: var(--card, #eef0f2);
}
.polarity-sign::after {
  content: '';
  inset: 0;
  rotate: 90deg;
  scale: var(--travel, 0) 1;
}
.polarity-knob {
  transition: box-shadow 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.polarity-track {
  transition: box-shadow 140ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .polarity-track:hover {
    box-shadow: inset 0 0 0 3px var(--border, #b4bbc3);
  }
}
.polarity-track:active .polarity-knob {
  box-shadow: 0 0 0 4px var(--filing);
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .polarity-knob,
  .polarity-track {
    transition: none;
  }
}
`;
