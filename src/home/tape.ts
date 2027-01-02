import { createWeave, type Weave } from '@library/cloth/tearing-cloth/react.tsx';

export type Point = readonly [x: number, y: number];
export type Frame = { weave: Weave; spot: Point; torn: number };
export type Tape = { frames: Frame[] };

export const FRAME = 1000 / 60;
export const PULL = 34;
const AFTER = 30;
const TRAITS = { strength: 1, weave: 2.1, weight: 1, wind: 0.4, fray: 1, slack: 0.012 };

type Held = Pick<Weave, 'corner' | 'side' | 'beside' | 'cut' | 'T' | 'fray'>;

function still(weave: Weave, before: Frame | undefined, held: { now: Held; torn: number; count: number }) {
  const { count, torn } = weave;
  if (!before || held.torn !== torn || held.count !== count) {
    held.now = { corner: weave.corner.slice(), side: weave.side.slice(), beside: weave.beside.slice(), cut: weave.cut.slice(), T: weave.T.slice(0, count * 2), fray: weave.fray.slice(0, count * 2) };
    held.torn = torn;
    held.count = count;
  }
  const twins = [...weave.twins];
  const rips = weave.rips.map((rip) => ({ ...rip, path: [...rip.path] }));
  const loose = weave.loose.map((each) => ({ ...each }));
  const tacked = weave.tacked();
  return {
    ...held.now,
    nx: weave.nx,
    ny: weave.ny,
    eye: weave.eye,
    triangles: weave.triangles,
    P: weave.P.slice(0, count * 3),
    Q: weave.Q.slice(0, count * 3),
    N: weave.N.slice(0, count * 3),
    tired: weave.tired.slice(0, count * 2),
    count,
    torn,
    twins,
    rips,
    loose,
    seams: [],
    sewn: 1,
    sewing: false,
    drop: 'none',
    shade() {},
    spot: weave.spot,
    tacked: () => tacked,
  } as unknown as Weave;
}

export async function record(width: number, height: number, route: [Point, Point, Point], told: (share: number) => void, alive: () => boolean): Promise<Tape | null> {
  const cell = Math.max(13, Math.min(19, Math.sqrt((width * height) / 2600)));
  const weave = createWeave(width, height, cell, () => TRAITS);
  const at = (s: number, k: 0 | 1) => ((1 - s) ** 2 * route[0][k] + 2 * s * (1 - s) * route[1][k] + s * s * route[2][k]) * (k ? height : width);
  for (let n = 0; n < 24; n++) weave.step(n * FRAME);
  weave.slit(at(0, 0) - width * 0.07, at(0, 1) - height * 0.05, width * 0.13, height * 0.07);
  for (let n = 0; n < 20; n++) weave.step((n + 24) * FRAME);
  const [fromX, fromY] = [at(0, 0), at(0, 1)];
  const hand = weave.grab(fromX, fromY + height * 0.03, cell * 2.6) ?? weave.grab(fromX - width * 0.03, fromY + height * 0.06, cell * 3);
  const thread = hand?.grip[0]?.point ?? 0;
  const frames: Frame[] = [];
  const held = { now: {} as Held, torn: -1, count: -1 };
  const whole = PULL + AFTER;
  for (let n = 0; n < whole; n++) {
    if (!alive()) return null;
    weave.shade();
    const shot = still(weave, frames[n - 1], held);
    frames.push({ weave: shot, spot: [weave.P[thread * 3]!, weave.P[thread * 3 + 1]!], torn: weave.torn });
    const s = Math.min(1, (n + 1) / PULL);
    const eased = s * s * (3 - 2 * s);
    if (hand) [hand.x, hand.y] = [at(eased, 0), at(eased, 1)];
    for (let part = 0; part < 2; part++) weave.step((44 + n + part / 2) * FRAME);
    told((n + 1) / whole);
    if (n % 3 === 2) await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  return { frames };
}
