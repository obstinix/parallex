'use client';

import { type Ref, useEffect, useImperativeHandle, useRef } from 'react';

export function Bell({
  ref,
  label,
  count,
  onRing,
  sound = false,
  cord = 30,
  weight = 21,
  swing = 9,
  clapper = 58,
  pitch = 830,
}: BellProps) {
  const root = useRef<HTMLButtonElement>(null);
  const live = useRef({ sound, cord, weight, swing, clapper, pitch });
  const bell = useRef<ReturnType<typeof createBell>>(null);
  const told = useRef(onRing);
  const before = useRef(count);

  useEffect(() => {
    live.current = { sound, cord, weight, swing, clapper, pitch };
    told.current = onRing;
    bell.current?.wake();
  }, [sound, cord, weight, swing, clapper, pitch, onRing]);

  useEffect(() => {
    const made = createBell(root.current!, () => live.current, (power) => told.current?.(power));
    bell.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => {
    if (count !== undefined && before.current !== undefined && count > before.current) bell.current?.ring();
    before.current = count;
  }, [count]);

  useImperativeHandle(ref, () => ({
    ring: (push) => bell.current?.ring(push),
    at: () => bell.current?.at() ?? 0,
  }));

  return (
    <button ref={root} className="bell" type="button" aria-label={label}>
      <style href="bell" precedence="component">{css}</style>
      <svg viewBox="-66 -8 132 150" aria-hidden="true">
        <path className="bell-waves" />
        <circle className="bell-hook" r="6" />
        <g className="bell-body">
          <path className="bell-cord" />
          <g className="bell-crown">
            <g className="bell-clapper">
              <path d="M0 6v62" />
              <circle r="10" cy="76" />
            </g>
            <path className="bell-shell" d="M-8 0C-28 4-23 48-37 70q-3 6 3 6h68q6 0 3-6C23 48 28 4 8 0q-8-3-16 0Z" />
            <path className="bell-lip" d="M-34 68h68" />
            <path className="bell-shine" d="M-16 18c-4 12-5 24-9 36" />
          </g>
        </g>
      </svg>
    </button>
  );
}

export type BellHandle = { ring: (push?: number) => void; at: () => number };

export type BellProps = {
  ref?: Ref<BellHandle>;
  label: string;
  count?: number;
  onRing?: (power: number) => void;
  sound?: boolean;
  cord?: number;
  weight?: number;
  swing?: number;
  clapper?: number;
  pitch?: number;
};

type Settings = { sound: boolean; cord: number; weight: number; swing: number; clapper: number; pitch: number };

function createBell(root: HTMLElement, read: () => Settings, tell: (power: number) => void) {
  const part = <T extends Element>(name: string) => root.querySelector<T & { style: CSSStyleDeclaration }>(`.bell-${name}`)!;
  const [body, crown, tongue, string, waves] = [part('body'), part('crown'), part('clapper'), part('cord'), part<SVGPathElement>('waves')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const listen = { signal: quit.signal };
  const widest = 1.15;
  let angle = 0;
  let speed = 0;
  let tongueAt = 0;
  let tongueSpeed = 0;
  let wave = 1;
  let loud = 0;
  let grip: { pointer: number; from: number; at: number; moved: boolean } | null = null;
  let pulled = false;
  let context: AudioContext | null = null;
  let struck = -Infinity;
  let frame = 0;
  let last = 0;

  function sing(power: number) {
    const { sound, pitch } = read();
    if (!sound || !navigator.userActivation?.hasBeenActive) return;
    context ??= new AudioContext();
    void context.resume();
    const now = context.currentTime;
    for (const [times, share, long] of [[1, 0.2, 1.9], [2.01, 0.1, 1.3], [2.74, 0.07, 0.9], [5.4, 0.03, 0.4]] as const) {
      const voice = context.createOscillator();
      const level = context.createGain();
      voice.frequency.value = pitch * times;
      level.gain.setValueAtTime(0.0001, now);
      level.gain.exponentialRampToValueAtTime(Math.max(0.0002, share * power), now + 0.004);
      level.gain.exponentialRampToValueAtTime(0.0001, now + long);
      voice.connect(level).connect(context.destination);
      voice.start(now);
      voice.stop(now + long);
    }
  }

  function strike(power: number, now: number) {
    if (power < 0.07 || now - struck < 140) return;
    struck = now;
    wave = 0;
    loud = Math.min(1, 0.25 + power);
    sing(loud);
    tell(loud);
  }

  function draw() {
    const { cord } = read();
    const turn = (radians: number) => `${((radians * 180) / Math.PI).toFixed(2)}deg`;
    body.style.rotate = turn(-angle);
    crown.style.translate = `0 ${cord}px`;
    tongue.style.rotate = turn(-tongueAt);
    string.setAttribute('d', `M0 0V${cord + 3}`);
    const [x, y] = [Math.sin(angle) * (cord + 42), Math.cos(angle) * (cord + 42)];
    let arcs = '';
    for (const far of [47, 57]) {
      const radius = far + wave * 12;
      for (const side of [-1, 1]) {
        const [dx, dy] = [Math.cos(0.44) * radius * side, Math.sin(0.44) * radius];
        arcs += `M${(x + dx).toFixed(1)} ${(y - dy).toFixed(1)}A${radius.toFixed(1)} ${radius.toFixed(1)} 0 0 ${side > 0 ? 1 : 0} ${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
      }
    }
    waves.setAttribute('d', arcs);
    waves.style.opacity = (Math.max(0, 1 - wave) * loud).toFixed(3);
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { cord, weight, swing, clapper } = read();
    const loss = swing / 10;
    for (let round = 0; round < 4; round++) {
      const s = seconds / 4;
      const fell = speed;
      if (grip?.moved) speed = (grip.at - angle) * 26;
      else speed += (-Math.sin(angle) * ((weight * 100) / (cord + 44)) - speed * loss) * s;
      const rub = 0.45 * s;
      speed -= Math.sign(speed) * Math.min(Math.abs(speed), rub);
      tongueSpeed -= Math.sign(tongueSpeed) * Math.min(Math.abs(tongueSpeed), rub);
      angle = Math.max(-widest, Math.min(widest, angle + speed * s));
      tongueSpeed += (-Math.sin(tongueAt + angle) * ((weight * 100) / clapper) - (speed - fell) / s * 0.92 - tongueSpeed * 0.9) * s;
      tongueAt += tongueSpeed * s;
      const reach = 0.36;
      if (Math.abs(tongueAt) > reach) {
        const hard = Math.abs(tongueSpeed) / 9;
        tongueAt = Math.sign(tongueAt) * reach;
        if (Math.sign(tongueSpeed) === Math.sign(tongueAt)) {
          strike(hard, now);
          speed += tongueSpeed * 0.02;
          tongueSpeed *= -0.34;
        }
      }
    }
    wave = Math.min(1, wave + seconds * 2.1);
    const still = !grip && wave === 1 && Math.abs(angle) + Math.abs(speed) + Math.abs(tongueAt) + Math.abs(tongueSpeed) < 0.05;
    if (still) [angle, speed, tongueAt, tongueSpeed] = [0, 0, 0, 0];
    draw();
    frame = still ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    if (calm.matches) return draw();
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function ring(push = 3.4) {
    if (calm.matches) {
      struck = -Infinity;
      strike(0.6, performance.now());
      wave = 0;
      draw();
      setTimeout(() => {
        wave = 1;
        draw();
      }, 420);
      return;
    }
    speed += push;
    wake();
  }

  const aim = (event: PointerEvent) => {
    const hook = part<SVGCircleElement>('hook').getBoundingClientRect();
    return Math.atan2(event.clientX - hook.left - hook.width / 2, Math.max(20, event.clientY - hook.top));
  };
  root.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    pulled = false;
    root.setPointerCapture(event.pointerId);
    grip = { pointer: event.pointerId, from: aim(event) - angle, at: angle, moved: false };
  }, listen);
  root.addEventListener('pointermove', (event) => {
    if (event.pointerId !== grip?.pointer || calm.matches) return;
    const next = aim(event) - grip.from;
    if (!grip.moved && Math.abs(next - angle) < 0.09) return;
    grip.moved = pulled = true;
    grip.at = Math.max(-widest, Math.min(widest, next));
    wake();
  }, listen);
  for (const type of ['pointerup', 'pointercancel'] as const) {
    root.addEventListener(type, () => {
      grip = null;
      wake();
    }, listen);
  }
  root.addEventListener('click', (event) => {
    if (pulled && event.detail) return;
    const box = root.getBoundingClientRect();
    const side = event.detail && event.clientX > box.left + box.width / 2 ? -1 : 1;
    ring(3.4 * side);
  }, listen);
  draw();

  return {
    wake,
    ring,
    at: () => angle,
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
      void context?.close();
    },
  };
}

const css = `
.bell {
  --shell: #d9a72e;
  --iron: #3a3027;
  display: block;
  width: 190px;
  aspect-ratio: 132 / 150;
  padding: 0;
  border: 0;
  border-radius: 24px;
  background: none;
  color: inherit;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
}
.bell:active {
  cursor: grabbing;
}
.bell:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 4px;
}
.bell svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  fill: var(--iron);
}
.bell-clapper {
  transform-origin: 0 6px;
}
.bell-cord,
.bell-clapper path {
  stroke: var(--iron);
  stroke-width: 4;
}
.bell-shell {
  fill: var(--shell);
}
.bell-lip,
.bell-shine,
.bell-waves {
  fill: none;
  stroke-linecap: round;
}
.bell-lip {
  stroke: var(--iron);
  stroke-opacity: 0.3;
  stroke-width: 3;
}
.bell-shine {
  stroke: #fff;
  stroke-opacity: 0.6;
  stroke-width: 5;
}
.bell-waves {
  stroke: currentColor;
  stroke-width: 3;
}
.bell svg {
  transition: rotate 220ms cubic-bezier(0.2, 0.8, 0.2, 1), scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.bell svg {
  transform-origin: 50% 5%;
}
@media (hover: hover) {
  .bell:hover svg {
    rotate: 2.5deg;
  }
}
.bell:active svg {
  scale: 0.96;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .bell:is(:hover, :active) svg {
    rotate: none;
    scale: none;
  }
  .bell svg {
    transition: none;
  }
}
`;
