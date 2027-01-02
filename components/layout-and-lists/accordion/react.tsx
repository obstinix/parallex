'use client';

import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

export function Accordion({
  sections,
  open = 0,
  pleats = 7,
  squeeze = 26,
  stiffness = 320,
  damping = 25,
}: AccordionProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ pleats, squeeze, stiffness, damping });
  const bellows = useRef<ReturnType<typeof createBellows>>(null);
  const name = useId();
  const [at, setAt] = useState(open);

  useEffect(() => {
    live.current = { pleats, squeeze, stiffness, damping };
    bellows.current?.wake();
  }, [pleats, squeeze, stiffness, damping]);

  useEffect(() => {
    const made = createBellows(root.current!, () => live.current);
    bellows.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => bellows.current?.wake(), [at]);

  return (
    <div ref={root} className="bellows">
      <style href="accordion" precedence="component">{css}</style>
      {sections.map(({ title, body }, index) => (
        <section key={title} className="bellows-part" data-open={index === at || undefined}>
          <h3>
            <button type="button" id={`${name}-${index}`} aria-expanded={index === at} aria-controls={`${name}-body-${index}`} onClick={() => setAt(index === at ? -1 : index)}>{title}</button>
          </h3>
          <div className="bellows-room" id={`${name}-body-${index}`} role="region" aria-labelledby={`${name}-${index}`} inert={index !== at}>
            <svg className="bellows-skin" aria-hidden="true">
              <path />
              <path />
            </svg>
            <div className="bellows-body">{body}</div>
          </div>
        </section>
      ))}
    </div>
  );
}

export type AccordionProps = {
  sections: { title: string; body: ReactNode }[];
  open?: number;
  pleats?: number;
  squeeze?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { pleats: number; squeeze: number; stiffness: number; damping: number };

function createBellows(root: HTMLElement, read: () => Settings) {
  const parts = [...root.querySelectorAll<HTMLElement>('.bellows-part')].map((part) => ({
    part,
    room: part.querySelector<HTMLElement>('.bellows-room')!,
    body: part.querySelector<HTMLElement>('.bellows-body')!,
    skins: [...part.querySelectorAll<SVGPathElement>('.bellows-skin path')],
    at: -1,
    speed: 0,
  }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let last = 0;

  function show() {
    const { pleats, squeeze } = read();
    const count = Math.round(pleats);
    for (const { room, body, skins, at } of parts) {
      const width = room.clientWidth;
      const tall = Math.max(squeeze, at);
      const whole = Math.max(body.offsetHeight, squeeze + 1);
      const spread = Math.min(1, (tall - squeeze) / (whole - squeeze));
      const deep = 21 - spread * 13;
      const one = tall / count;
      room.style.height = `${tall.toFixed(2)}px`;
      body.style.opacity = Math.max(0, spread * 1.6 - 0.6).toFixed(3);
      body.style.transform = `scaleY(${(0.55 + spread * 0.45).toFixed(4)})`;
      let outline = 'M0 0';
      let creases = '';
      for (let i = 0; i < count; i++) {
        outline += `L${deep.toFixed(1)} ${((i + 0.5) * one).toFixed(1)}L0 ${((i + 1) * one).toFixed(1)}`;
        creases += `M0 ${(i * one).toFixed(1)}H${width}M${deep.toFixed(1)} ${((i + 0.5) * one).toFixed(1)}H${(width - deep).toFixed(1)}`;
      }
      outline += `H${width}`;
      for (let i = count - 1; i >= 0; i--) outline += `L${(width - deep).toFixed(1)} ${((i + 0.5) * one).toFixed(1)}L${width} ${(i * one).toFixed(1)}`;
      skins[0]!.setAttribute('d', `${outline}Z`);
      skins[1]!.setAttribute('d', creases);
      skins[1]!.style.opacity = (0.85 - spread * 0.68).toFixed(3);
    }
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { squeeze, stiffness, damping } = read();
    let busy = false;
    for (const each of parts) {
      const goal = each.part.hasAttribute('data-open') ? each.body.offsetHeight : squeeze;
      if (each.at < 0 || calm.matches) Object.assign(each, { at: goal, speed: 0 });
      each.speed += ((goal - each.at) * stiffness - each.speed * damping) * seconds;
      each.at += each.speed * seconds;
      if (each.at < squeeze * 0.72) Object.assign(each, { at: squeeze * 0.72, speed: Math.abs(each.speed) * 0.3 });
      if (Math.abs(goal - each.at) < 0.2 && Math.abs(each.speed) < 4) Object.assign(each, { at: goal, speed: 0 });
      else busy = true;
    }
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const resized = new ResizeObserver(wake);
  resized.observe(root);
  for (const { body } of parts) resized.observe(body);

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
    },
  };
}

const css = `
.bellows {
  width: 100%;
}
.bellows h3 {
  margin: 0;
  font: inherit;
}
.bellows h3 button {
  position: relative;
  display: block;
  width: 100%;
  padding: 15px 24px 17px;
  border: 0;
  border-radius: 9px;
  background: var(--foreground, #14171c);
  color: var(--card, #eef0f2);
  font: inherit;
  font-size: 19px;
  font-weight: 600;
  line-height: 1.25;
  text-align: left;
  cursor: pointer;
}
.bellows h3 button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.bellows-room {
  position: relative;
  width: calc(100% - 28px);
  height: 26px;
  margin: 0 auto;
  overflow: hidden;
}
.bellows-skin {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.bellows-skin path:first-child {
  fill: var(--bellows, #b5302a);
}
.bellows-skin path:last-child {
  fill: none;
  stroke: #14171c;
  stroke-width: 1.6;
}
.bellows-body {
  position: absolute;
  inset: 0 0 auto;
  transform-origin: 50% 0;
}
.bellows h3 button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.bellows h3 button:active {
  scale: 0.985;
  transition-duration: 0s;
}
@media (hover: hover) {
  .bellows h3 button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .bellows h3 button {
    transition: none;
  }
}
`;
