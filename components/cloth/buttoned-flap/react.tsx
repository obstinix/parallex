'use client';

import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from 'react';

export function ButtonedFlap({
  label,
  children,
  open: given,
  defaultOpen = false,
  onOpenChange,
  height = 250,
  weight = 27,
  stiff = 44,
  air = 6,
  through = 430,
}: ButtonedFlapProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = given ?? inner;
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ weight, stiff, air, through });
  const flap = useRef<ReturnType<typeof createFlap>>(null);

  useEffect(() => {
    live.current = { weight, stiff, air, through };
    flap.current?.wake();
  }, [weight, stiff, air, through]);

  useEffect(() => {
    const made = createFlap(root.current!, () => live.current, open);
    flap.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => flap.current?.set(open), [open]);

  function turn() {
    setInner(!open);
    onOpenChange?.(!open);
  }

  return (
    <div ref={root} className="flap" style={{ '--height': `${height}px` } as CSSProperties}>
      <style href="buttoned-flap" precedence="component">{css}</style>
      <div className="flap-behind" id={id} inert={!open}>{children}</div>
      <div className="flap-shadow" aria-hidden="true" />
      <div className="flap-cloth" aria-hidden="true" />
      <button className="flap-button" type="button" aria-label={label} aria-expanded={open} aria-controls={id} onClick={turn}>
        <svg viewBox="-24 -24 48 48" aria-hidden="true">
          <circle r="21" />
          <circle className="flap-rim" r="16" />
          <path d="m-5-5 10 10M5-5-5 5" />
        </svg>
      </button>
    </div>
  );
}

export type ButtonedFlapProps = {
  label: string;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  height?: number;
  weight?: number;
  stiff?: number;
  air?: number;
  through?: number;
};

type Settings = { weight: number; stiff: number; air: number; through: number };

function createFlap(root: HTMLElement, read: () => Settings, start: boolean) {
  const cloth = root.querySelector<HTMLElement>('.flap-cloth')!;
  const shadow = root.querySelector<HTMLElement>('.flap-shadow')!;
  const button = root.querySelector<HTMLElement>('.flap-button')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const links = 14;
  const rate = 240;
  const wall = 2;
  const Y = new Float32Array(links + 1);
  const Z = new Float32Array(links + 1);
  const oldY = new Float32Array(links + 1);
  const oldZ = new Float32Array(links + 1);
  const strips: HTMLElement[] = [];
  let tall = 0;
  let want = start;
  let slip = start ? 1 : 0;
  let held = !start;
  let lift = 1;
  let from = [0, 0];
  let quiet = 0;
  let spare = 0;
  let frame = 0;
  let last = 0;

  const smooth = (t: number) => t * t * (3 - 2 * t);

  function cut() {
    cloth.style.setProperty('--links', String(links));
    let parent = cloth;
    for (let n = 0; n < links; n++) {
      const strip = document.createElement('div');
      strip.className = 'flap-strip';
      strip.style.setProperty('--n', String(n));
      for (const side of ['flap-front', 'flap-back']) {
        const face = document.createElement('div');
        face.className = side;
        strip.append(face);
      }
      if (n === links - 1) {
        for (const side of ['flap-hole', 'flap-hole flap-hole-back']) {
          const hole = document.createElement('i');
          hole.className = side;
          strip.append(hole);
        }
      }
      parent.append(strip);
      strips.push(strip);
      parent = strip;
    }
  }

  function lay() {
    for (let n = 0; n <= links; n++) {
      Y[n] = oldY[n] = ((held ? -1 : 1) * tall * n) / links;
      Z[n] = oldZ[n] = held ? 0 : wall;
    }
  }

  function step(seconds: number) {
    const { weight, stiff, air, through } = read();
    if (want) {
      slip = Math.min(1, slip + (seconds * 1000) / through);
      if (slip === 1 && held) {
        held = false;
        for (let n = 0; n <= links; n++) oldZ[n] = Z[n]! - (n / links) * 1.1;
      }
    } else if (!held) {
      held = true;
      lift = 0;
      from = [Y[links]!, Z[links]!];
    } else if (lift < 1) lift = Math.min(1, lift + seconds * 1.7);
    else slip = Math.max(0, slip - (seconds * 1000) / through);

    const pull = weight * 100 * seconds * seconds;
    const keep = 1 - air / 1000;
    for (let n = 1; n <= links; n++) {
      const [vy, vz] = [(Y[n]! - oldY[n]!) * keep, (Z[n]! - oldZ[n]!) * keep];
      oldY[n] = Y[n]!;
      oldZ[n] = Z[n]!;
      Y[n] = Y[n]! + vy + pull;
      Z[n] = Z[n]! + vz;
    }
    const each = tall / links;
    const bend = stiff / 100;
    for (let round = 0; round < 16; round++) {
      Y[0] = Z[0] = 0;
      if (held) {
        const s = smooth(lift);
        const tug = Math.sin(Math.PI * slip);
        Y[links] = from[0]! * (1 - s) - tall * s + tug * 5;
        Z[links] = from[1]! * (1 - s) + Math.sin(Math.PI * s) * tall * 0.44 + tug * 9;
      }
      for (const reach of [1, 2]) {
        const size = each * reach;
        for (let n = 0; n + reach <= links; n++) {
          const m = n + reach;
          const [dy, dz] = [Y[m]! - Y[n]!, Z[m]! - Z[n]!];
          const long = Math.hypot(dy, dz) || 1;
          if (reach > 1 && long > size) continue;
          const move = (((long - size) / long) * (reach > 1 ? bend : 1)) / 2;
          Y[n] = Y[n]! + dy * move;
          Z[n] = Z[n]! + dz * move;
          Y[m] = Y[m]! - dy * move;
          Z[m] = Z[m]! - dz * move;
        }
      }
      for (let n = 1; n <= links; n++) if (Z[n]! < wall) Z[n] = held && lift === 1 ? Math.max(0, Z[n]!) : wall;
    }
  }

  function draw() {
    let before = 0;
    let [low, high, out] = [0, 0, 0];
    const dim = (n: number) => {
      const turn = Math.atan2(Z[n + 1]! - Z[n]!, Y[n]! - Y[n + 1]!);
      return Math.min(0.62, Math.abs(Math.sin(turn)) * 0.66);
    };
    strips.forEach((strip, n) => {
      const turn = Math.atan2(Z[n + 1]! - Z[n]!, Y[n]! - Y[n + 1]!);
      const more = Math.atan2(Math.sin(turn - before), Math.cos(turn - before));
      before = turn;
      low = Math.max(low, Y[n + 1]!);
      high = Math.min(high, Y[n + 1]!);
      out = Math.max(out, Z[n + 1]!);
      strip.style.transform = `rotateX(${(-more).toFixed(4)}rad)`;
      strip.style.setProperty('--above', ((dim(n) + dim(Math.min(links - 1, n + 1))) / 2).toFixed(3));
      strip.style.setProperty('--below', ((dim(n) + dim(Math.max(0, n - 1))) / 2).toFixed(3));
    });
    shadow.style.transform = `translateY(${(high + 3 + out * 0.12).toFixed(1)}px) scaleY(${((low - high) / tall).toFixed(3)})`;
    const tilt = Math.sin(Math.PI * slip);
    button.style.transform = `perspective(240px) translateY(${(tilt * 3).toFixed(1)}px) rotateX(${(tilt * 84).toFixed(1)}deg)`;
    root.toggleAttribute('data-under', slip >= 0.5 && held);
  }

  function still() {
    held = !want;
    slip = want ? 1 : 0;
    lift = 1;
    lay();
    draw();
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.034));
    last = now;
    if (calm.matches) {
      frame = 0;
      return still();
    }
    for (spare += seconds * rate; spare >= 1; spare--) step(1 / rate);
    draw();
    let fastest = 0;
    for (let n = 0; n <= links; n++) fastest = Math.max(fastest, Math.abs(Y[n]! - oldY[n]!), Math.abs(Z[n]! - oldZ[n]!));
    const there = want ? !held : held && lift === 1 && slip === 0;
    quiet = there && fastest < 0.03 ? quiet + 1 : 0;
    frame = quiet > 8 ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    quiet = 0;
    frame = requestAnimationFrame(tick);
  }

  cut();
  const resized = new ResizeObserver(() => {
    if (cloth.clientHeight === tall) return;
    tall = cloth.clientHeight;
    lay();
    draw();
  });
  resized.observe(cloth);

  return {
    wake,
    set(next: boolean) {
      if (next === want) return;
      want = next;
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      cloth.replaceChildren();
    },
  };
}

const css = `
.flap {
  --lap: 52px;
  --lining: #ead9bd;
  --horn: #5b3a22;
  --fabric:
    repeating-linear-gradient(45deg, rgb(255 255 255 / 0.07) 0 1px, transparent 1px 4px),
    repeating-linear-gradient(90deg, rgb(244 226 190 / 0.62) 0 2px, transparent 2px 48px),
    repeating-linear-gradient(rgb(244 226 190 / 0.62) 0 2px, transparent 2px 48px),
    repeating-linear-gradient(90deg, transparent 0 14px, rgb(28 26 44 / 0.52) 14px 36px, transparent 36px 48px),
    repeating-linear-gradient(transparent 0 14px, rgb(28 26 44 / 0.52) 14px 36px, transparent 36px 48px),
    #bb342c;
  position: relative;
  width: 100%;
  height: var(--height);
}
.flap-behind {
  position: absolute;
  inset: var(--lap) 0 0;
  box-sizing: border-box;
  overflow: auto;
  border-radius: 6px 6px 0 0;
  background: var(--lining);
  box-shadow: inset 0 9px 12px -6px rgb(40 12 4 / 0.55), inset 7px 0 9px -6px rgb(40 12 4 / 0.4), inset -7px 0 9px -6px rgb(40 12 4 / 0.4);
}
.flap-shadow {
  position: absolute;
  top: 100%;
  right: 0;
  left: 0;
  height: 100%;
  background: rgb(30 8 4 / 0.5);
  filter: blur(9px);
  transform-origin: 50% 0;
  pointer-events: none;
}
.flap-cloth {
  position: absolute;
  z-index: 2;
  inset: 0;
  perspective: 1100px;
  perspective-origin: 50% 70%;
  pointer-events: none;
}
.flap-cloth,
.flap-strip {
  transform-style: preserve-3d;
}
.flap-strip {
  position: absolute;
  right: 0;
  bottom: 100%;
  left: 0;
  height: calc(var(--height) / var(--links));
  transform-origin: 50% 100%;
}
.flap-cloth > .flap-strip {
  bottom: 0;
}
.flap-front,
.flap-back {
  position: absolute;
  inset: -0.6px 0;
  background: linear-gradient(rgb(28 8 10 / var(--above, 0)), rgb(28 8 10 / var(--below, 0))), repeating-linear-gradient(#f4e2be 0 7px, transparent 7px 11px) 7px 0 / 2px 100% no-repeat, repeating-linear-gradient(#f4e2be 0 7px, transparent 7px 11px) calc(100% - 7px) 0 / 2px 100% no-repeat, var(--fabric);
  background-position: 0 0, 7px 0, calc(100% - 7px) 0, 0 var(--from), 0 var(--from), 0 var(--from), 0 var(--from), 0 var(--from);
  background-size: auto, 2px 100%, 2px 100%, 100% var(--height), 100% var(--height), 100% var(--height), 100% var(--height), 100% var(--height);
  --from: calc((var(--n) + 1 - var(--links)) * var(--height) / var(--links));
  backface-visibility: hidden;
}
.flap-back {
  background: linear-gradient(rgb(60 30 8 / var(--above, 0)), rgb(60 30 8 / var(--below, 0))), linear-gradient(90deg, rgb(120 80 40 / 0.28) 0 9px, transparent 9px calc(100% - 9px), rgb(120 80 40 / 0.28) calc(100% - 9px)), var(--lining);
  transform: rotateX(180deg);
}
.flap-strip:not(:has(> .flap-strip)) > .flap-front {
  border-top: 2px solid #7d1f1a;
  border-radius: 7px 7px 0 0;
}
.flap-hole {
  position: absolute;
  bottom: -14px;
  left: 50%;
  width: 44px;
  height: 5px;
  margin-left: -22px;
  border: 2px solid #f4e2be;
  border-radius: 9px;
  box-sizing: border-box;
  background: #2a0f0c;
  transform: translateZ(0.6px);
  backface-visibility: hidden;
}
.flap-hole-back {
  transform: rotateX(180deg) translateZ(0.6px);
}
.flap-button {
  position: absolute;
  z-index: 3;
  top: 7px;
  left: 50%;
  width: 48px;
  height: 48px;
  margin: 0 0 0 -24px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
}
.flap[data-under] .flap-button {
  z-index: 1;
}
.flap-button:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 2px;
  box-shadow: 0 0 0 7px #14171c;
}
.flap-button svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: var(--horn);
  filter: drop-shadow(0 3px 3px rgb(20 4 0 / 0.5));
  transition: scale 120ms;
}
.flap-button:active svg {
  scale: 0.92;
}
.flap-rim {
  fill: color-mix(in srgb, var(--horn), black 22%);
  stroke: rgb(255 236 206 / 0.3);
  stroke-width: 1.5;
}
.flap-button path {
  stroke: #f4e2be;
  stroke-linecap: round;
  stroke-width: 2.6;
}
.flap-button {
  transition: box-shadow 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .flap-button:hover {
    box-shadow: 0 0 0 5px rgb(255 255 255 / 0.28);
  }
}
@media (prefers-reduced-motion: reduce) {
  .flap-button {
    transition: none;
  }
}
`;
