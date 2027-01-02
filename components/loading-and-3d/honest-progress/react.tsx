'use client';

import { useEffect, useRef } from 'react';

export function HonestProgress({
  label,
  done,
  of,
  memory = 5,
  doubt = 1.6,
  patience = 2.5,
  ease = 5,
}: HonestProgressProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ memory, doubt, patience, ease });
  const clock = useRef<ReturnType<typeof createEstimate>>(null);

  useEffect(() => {
    live.current = { memory, doubt, patience, ease };
  }, [memory, doubt, patience, ease]);

  useEffect(() => {
    const made = createEstimate(root.current!, () => live.current);
    clock.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => clock.current?.set(done, of), [done, of]);

  return (
    <div ref={root} className="guess">
      <style href="honest-progress" precedence="component">{css}</style>
      <p className="guess-words" role="status" />
      <div className="guess-line" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={of} aria-valuenow={done}>
        <svg aria-hidden="true">
          <path className="guess-marks" />
          <path className="guess-past" />
          <path className="guess-band" />
          <path className="guess-likely" />
          <path className="guess-now" />
        </svg>
      </div>
    </div>
  );
}

export type HonestProgressProps = {
  label: string;
  done: number;
  of: number;
  memory?: number;
  doubt?: number;
  patience?: number;
  ease?: number;
};

type Settings = { memory: number; doubt: number; patience: number; ease: number };

function inWords(seconds: number) {
  if (seconds < 1.5) return 'a second';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  const minutes = Math.round(seconds / 60);
  return minutes === 1 ? 'a minute' : `${minutes} minutes`;
}

function createEstimate(root: HTMLElement, read: () => Settings) {
  const words = root.querySelector<HTMLElement>('.guess-words')!;
  const line = root.querySelector<HTMLElement>('.guess-line')!;
  const path = (name: string) => root.querySelector<SVGPathElement>(`.guess-${name}`)!;
  const [marks, past, band, likely, now] = ['marks', 'past', 'band', 'likely', 'now'].map(path) as [SVGPathElement, SVGPathElement, SVGPathElement, SVGPathElement, SVGPathElement];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const shown = { early: 8, late: 16, scale: 16 };
  let steps: number[] = [];
  let started = 0;
  let stepped = 0;
  let spent = 0;
  let done = 0;
  let of = 1;
  let said = '';
  let saidAt = 0;
  let frame = 0;
  let last = 0;

  function guess() {
    const { memory, doubt, patience } = read();
    const left = of - done;
    const since = (performance.now() - stepped) / 1000;
    if (!steps.length) return { early: left * 0.4 + since, late: left * 1.6 + since * 2, stalled: false };
    const weights = steps.map((_, index) => Math.exp((index - steps.length + 1) / memory));
    const total = weights.reduce((sum, each) => sum + each, 0);
    const mean = steps.reduce((sum, each, index) => sum + each * weights[index]!, 0) / total;
    const spread = Math.sqrt(steps.reduce((sum, each, index) => sum + (each - mean) ** 2 * weights[index]!, 0) / total);
    const slow = Math.max(mean, since > mean * patience ? since : 0);
    const wobble = (spread * doubt * Math.sqrt(left) + (mean * left * 0.55) / Math.sqrt(steps.length + 1)) * (slow > mean ? 1.8 : 1);
    const middle = Math.max(0, mean * left - Math.min(since, mean)) + (slow > mean ? since : 0);
    return { early: Math.max(0, middle - wobble), late: middle + wobble, stalled: slow > mean };
  }

  function say(early: number, late: number, stalled: boolean) {
    const time = performance.now();
    let next: string;
    if (!started) next = 'Nothing has started yet.';
    else if (done >= of) next = `Done. It took ${inWords(spent)}.`;
    else if (steps.length < 2) next = 'I do not know yet.';
    else if (stalled) next = `Nothing has moved for ${inWords((time - stepped) / 1000)}.`;
    else if (late < 3) next = 'Any moment now.';
    else if (late - early < 3 || late / Math.max(1, early) < 1.35) next = `About ${inWords((early + late) / 2)}.`;
    else next = `Between ${Math.max(1, Math.round(early > 90 ? early / 60 : early))} and ${inWords(late)}.`;
    if (next === said || (time - saidAt < 900 && done < of && done > 0)) return;
    said = next;
    saidAt = time;
    words.textContent = next;
  }

  function show() {
    const [wide, tall] = [line.clientWidth, line.clientHeight];
    if (!wide) return;
    const unit = wide / shown.scale;
    const at = (seconds: number) => Math.min(wide, seconds * unit);
    const bar = tall - 26;
    const present = at(spent);
    const [early, late] = [at(spent + shown.early), at(spent + shown.late)];
    const whole = started && done >= of;
    let ticks = '';
    const gap = [1, 2, 5, 10, 30, 60, 300].find((each) => each * unit > 26) ?? 600;
    for (let second = 0; second * unit <= wide + 0.5; second += gap) ticks += `M${(second * unit).toFixed(1)} ${tall}v${second % (gap * 5) ? -8 : -15}`;
    marks.setAttribute('d', ticks);
    past.setAttribute('d', `M0 0H${present.toFixed(1)}V${bar}H0Z`);
    const top = bar * 0.5;
    const middle = (early + late) / 2;
    band.setAttribute('d', whole || !started ? '' : `M${early.toFixed(1)} ${bar}C${((early + middle) / 2).toFixed(1)} ${bar} ${((early + middle) / 2).toFixed(1)} 0 ${middle.toFixed(1)} 0S${((late + middle) / 2).toFixed(1)} ${bar} ${late.toFixed(1)} ${bar}Z`);
    likely.setAttribute('d', whole || !started ? '' : `M${present.toFixed(1)} ${top + bar / 2}H${early.toFixed(1)}`);
    now.setAttribute('d', `M${present.toFixed(1)} -9V${bar + 9}`);
  }

  function tick(time: number) {
    const seconds = Math.max(0, Math.min((time - last) / 1000, 0.05));
    last = time;
    const finished = done >= of;
    if (!finished) spent = (performance.now() - started) / 1000;
    const { early, late, stalled } = finished ? { early: 0, late: 0, stalled: false } : guess();
    const near = calm.matches ? 1 : 1 - Math.exp(-read().ease * seconds);
    shown.early += (early - shown.early) * near;
    shown.late += (late - shown.late) * near;
    const wanted = finished ? spent * 1.08 : Math.max(shown.scale * 0.6, (spent + late) * 1.08);
    shown.scale += (wanted - shown.scale) * near * 0.6;
    root.toggleAttribute('data-stalled', stalled);
    say(early, late, stalled);
    show();
    const still = finished && Math.abs(wanted - shown.scale) < spent * 0.0005;
    frame = still ? 0 : requestAnimationFrame(tick);
  }

  const resized = new ResizeObserver(show);
  resized.observe(line);
  say(0, 0, false);

  return {
    set(next: number, whole: number) {
      const time = performance.now();
      if (next < done || (next === 0 && done === 0)) {
        steps = [];
        spent = 0;
        started = 0;
        said = '';
        Object.assign(shown, { early: whole * 0.4, late: whole * 1.6, scale: whole * 1.7 });
      }
      if (next > done) {
        if (!started) started = time - 1;
        else {
          const each = (time - stepped) / 1000 / (next - done);
          for (let n = done; n < next; n++) steps.push(each);
        }
        stepped = time;
      }
      done = next;
      of = whole;
      if (!started) {
        say(0, 0, false);
        return show();
      }
      if (done >= of) spent = (time - started) / 1000;
      if (frame) return;
      last = time;
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
    },
  };
}

const css = `
.guess {
  width: 100%;
}
.guess-words {
  margin: 0;
  min-height: 1.1em;
}
.guess-line {
  height: 92px;
}
.guess-line svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.guess-marks {
  fill: none;
  stroke: var(--slate, #4c545e);
  stroke-width: 2;
}
.guess-past {
  fill: var(--foreground, #14171c);
}
.guess-band {
  fill: var(--straw, #c9973a);
  transition: fill 300ms;
}
.guess[data-stalled] .guess-band {
  fill: #c23a31;
}
.guess-likely {
  fill: none;
  stroke: var(--slate, #4c545e);
  stroke-width: 3;
  stroke-dasharray: 3 9;
  stroke-linecap: round;
}
.guess-now {
  fill: none;
  stroke: var(--foreground, #14171c);
  stroke-width: 5;
  stroke-linecap: round;
}
`;
