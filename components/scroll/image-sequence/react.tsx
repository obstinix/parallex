'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';

export function ImageSequence({
  label,
  frames,
  onFrame,
  children,
  length = 2.6,
  follow = 13,
  many = 4,
}: ImageSequenceProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ follow, many });
  const told = useRef(onFrame);
  const film = useRef<ReturnType<typeof createFilm>>(null);

  useEffect(() => {
    told.current = onFrame;
  });

  useEffect(() => {
    live.current = { follow, many };
    film.current?.wake();
  }, [follow, many, length]);

  useEffect(() => {
    const made = createFilm(root.current!, frames, () => live.current, (index) => told.current?.(index));
    film.current = made;
    return () => made.stop();
  }, [frames]);

  return (
    <div ref={root} className="film" style={{ '--length': length } as CSSProperties}>
      <style href="image-sequence" precedence="component">{css}</style>
      <div className="film-stage">
        <canvas className="film-frame" role="img" aria-label={label} />
        {children}
      </div>
    </div>
  );
}

export type ImageSequenceProps = {
  label: string;
  frames: string[];
  onFrame?: (index: number) => void;
  children?: ReactNode;
  length?: number;
  follow?: number;
  many?: number;
};

type Settings = { follow: number; many: number };

function createFilm(root: HTMLElement, frames: string[], read: () => Settings, told: (index: number) => void) {
  const canvas = root.querySelector('canvas')!;
  const brush = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const scroller = scrollerOf(root);
  const got: (HTMLImageElement | undefined)[] = [];
  const queue = coarseToFine(frames.length);
  let busy = 0;
  let near = false;
  let shown = -1;
  let drawn = -1;
  let said = -1;
  let frame = 0;
  let last = 0;

  function wanted() {
    const view = viewOf(scroller);
    const box = root.getBoundingClientRect();
    const room = box.height - view.height;
    return room > 0 ? Math.min(1, Math.max(0, (view.top - box.top) / room)) : 0;
  }

  function closest(index: number) {
    for (let away = 0; away < frames.length; away++) {
      if (got[index - away]) return index - away;
      if (got[index + away]) return index + away;
    }
    return -1;
  }

  function show(again = false) {
    const index = Math.round(Math.max(0, shown) * (frames.length - 1));
    if (index !== said) told((said = index));
    const use = closest(index);
    if (use < 0 || (use === drawn && !again)) return;
    drawn = use;
    const picture = got[use]!;
    const fit = Math.min(canvas.width / picture.naturalWidth, canvas.height / picture.naturalHeight);
    const [wide, high] = [picture.naturalWidth * fit, picture.naturalHeight * fit];
    brush.clearRect(0, 0, canvas.width, canvas.height);
    brush.drawImage(picture, (canvas.width - wide) / 2, (canvas.height - high) / 2, wide, high);
  }

  async function load() {
    while (near && !quit.signal.aborted && busy < read().many && queue.length) {
      const index = queue.shift()!;
      const picture = new Image();
      picture.src = frames[index]!;
      busy++;
      picture
        .decode()
        .then(() => {
          got[index] = picture;
          show();
        })
        .catch(() => {})
        .finally(() => {
          busy--;
          load();
        });
    }
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const goal = wanted();
    shown += shown < 0 || calm.matches ? goal - shown : (goal - shown) * (1 - Math.exp(-read().follow * seconds));
    if (Math.abs(goal - shown) < 0.001) shown = goal;
    show();
    frame = shown === goal ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function lay() {
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * sharp);
    canvas.height = Math.round(canvas.clientHeight * sharp);
    show(true);
    wake();
  }

  scroller.addEventListener('scroll', wake, { passive: true, signal: quit.signal });
  const resized = new ResizeObserver(lay);
  resized.observe(canvas);
  const seen = new IntersectionObserver(
    ([entry]) => {
      near = entry!.isIntersecting;
      load();
    },
    { rootMargin: '100% 0px' },
  );
  seen.observe(root);

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      seen.disconnect();
      quit.abort();
    },
  };
}

function coarseToFine(count: number) {
  const order = new Set([0, count - 1]);
  for (let step = 16; step >= 1; step /= 2) {
    for (let index = 0; index < count; index += step) order.add(index);
  }
  return [...order];
}

function scrollerOf(element: HTMLElement) {
  for (let at = element.parentElement; at && at !== document.body; at = at.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  }
  return window;
}

const viewOf = (scroller: HTMLElement | Window) => {
  if (scroller instanceof Window) return { top: 0, height: window.innerHeight };
  const { top, height } = scroller.getBoundingClientRect();
  return { top, height };
};

const css = `
.film {
  position: relative;
  height: calc((1 + var(--length)) * 100cqh);
}
.film-stage {
  position: sticky;
  top: 0;
  height: 100cqh;
  overflow: clip;
}
.film-frame {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
`;
