export const springs = {
  snap: { stiffness: 520, damping: 38 },
  settle: { stiffness: 210, damping: 26 },
  heavy: { stiffness: 90, damping: 20 },
} as const;

export const curves = {
  enter: [0.2, 0.8, 0.2, 1],
  leave: [0.5, 0, 0.9, 0.4],
  even: [0.5, 0, 0.2, 1],
} as const;

type Curve = readonly [number, number, number, number];

export function bezier([x1, y1, x2, y2]: Curve) {
  const at = (a: number, b: number, t: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  return (progress: number) => {
    if (progress <= 0) return 0;
    if (progress >= 1) return 1;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 22; i++) {
      const middle = (low + high) / 2;
      if (at(x1, x2, middle) < progress) low = middle;
      else high = middle;
    }
    return at(y1, y2, (low + high) / 2);
  };
}

export function tween(from: number, to: number, time: number, curve: Curve, show: (value: number) => void) {
  const ease = bezier(curve);
  let frame = 0;
  let stopped = false;
  const done = new Promise<boolean>((resolve) => {
    let start = 0;
    const tick = (now: number) => {
      if (stopped) return resolve(false);
      start ||= now;
      const progress = Math.min(1, (now - start) / time);
      show(from + (to - from) * ease(progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else resolve(true);
    };
    frame = requestAnimationFrame(tick);
  });
  return {
    done,
    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
    },
  };
}
