type Timer = { due: number; run: () => void; every: number | null };

const FRAME = 1000 / 60;

export type Clock = ReturnType<typeof createClock>;

export function createClock(afterFrame: (cost: number, now: number) => void) {
  const real = {
    frame: window.requestAnimationFrame.bind(window),
    now: performance.now.bind(performance),
    setTimeout: window.setTimeout.bind(window),
    clearTimeout: window.clearTimeout.bind(window),
  };
  const born = Date.now();
  let rate = 1;
  let base = 0;
  let anchor = real.now();
  let ids = 1;
  let callbacks = new Map<number, FrameRequestCallback>();
  const timers = new Map<number, Timer>();
  let pumping = false;
  let alarm = 0;

  const now = () => base + (real.now() - anchor) * rate;

  function setRate(next: number) {
    base = now();
    anchor = real.now();
    rate = next;
    for (const animation of document.getAnimations()) govern(animation);
    arm();
    pump();
  }

  function govern(animation: Animation) {
    if (animation.timeline !== document.timeline || animation.playState === 'finished') return;
    if (rate === 0) animation.pause();
    else {
      animation.playbackRate = rate;
      if (animation.playState === 'paused') animation.play();
    }
  }

  function runTimers() {
    const time = now();
    for (const [id, timer] of [...timers].sort((a, b) => a[1].due - b[1].due)) {
      if (timer.due > time || !timers.has(id)) continue;
      if (timer.every === null) timers.delete(id);
      else timer.due = time + Math.max(timer.every, 4);
      timer.run();
    }
  }

  function arm() {
    real.clearTimeout(alarm);
    if (!rate || !timers.size) return;
    const due = Math.min(...[...timers.values()].map((timer) => timer.due));
    alarm = real.setTimeout(() => {
      runTimers();
      arm();
    }, Math.max(0, (due - now()) / rate));
  }

  function flush() {
    const started = real.now();
    const time = now();
    const due = callbacks;
    callbacks = new Map();
    for (const run of due.values()) run(time);
    if (due.size) afterFrame(real.now() - started, time);
  }

  function pump() {
    if (pumping || !rate || !callbacks.size) return;
    pumping = true;
    real.frame(() => {
      pumping = false;
      if (!rate) return;
      flush();
      pump();
    });
  }

  function advance(time: number) {
    base = now() + time;
    anchor = real.now();
    for (const animation of document.getAnimations()) {
      if (typeof animation.currentTime === 'number') animation.currentTime += time;
    }
    runTimers();
    flush();
  }

  window.requestAnimationFrame = (run) => {
    const id = ids++;
    callbacks.set(id, run);
    pump();
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    callbacks.delete(id);
  };
  performance.now = now;
  Date.now = () => Math.round(born + now());
  const addTimer = (run: TimerHandler, wait: number | undefined, every: boolean, rest: unknown[]) => {
    const id = ids++;
    timers.set(id, {
      due: now() + Math.max(0, wait ?? 0),
      every: every ? (wait ?? 0) : null,
      run: () => typeof run === 'function' && run(...rest),
    });
    arm();
    return id;
  };
  const clearTimer = (id?: number) => {
    if (id !== undefined) timers.delete(id);
  };
  Object.assign(window, {
    setTimeout: (run: TimerHandler, wait?: number, ...rest: unknown[]) => addTimer(run, wait, false, rest),
    setInterval: (run: TimerHandler, wait?: number, ...rest: unknown[]) => addTimer(run, wait, true, rest),
    clearTimeout: clearTimer,
    clearInterval: clearTimer,
  });
  for (const type of ['transitionrun', 'animationstart']) {
    document.addEventListener(
      type,
      () => {
        if (rate !== 1) for (const animation of document.getAnimations()) govern(animation);
      },
      true,
    );
  }

  return {
    real,
    now,
    get rate() {
      return rate;
    },
    setRate,
    step: () => advance(FRAME),
    skip(time: number, every = 32) {
      for (let passed = 0; passed < time; passed += every) advance(every);
    },
    clear() {
      callbacks.clear();
      timers.clear();
    },
  };
}
