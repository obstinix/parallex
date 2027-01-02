import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';

type Hand = { x: number; y: number };
type Weave = {
  nx: number;
  shed: number;
  drop: string;
  torn: number;
  rips: { path: number[] }[];
  step: (time: number) => void;
  share: () => number;
  grab: (x: number, y: number, reach?: number) => Hand | null;
  letGo: (hand: Hand) => void;
  slit: (x: number, y: number, length: number, drop: number) => void;
  drawAside: () => void;
  billow: (push: number) => void;
  tacked: () => number[];
};
type Create = (width: number, height: number, cell: number, read: () => object) => Weave;

const source = fileURLToPath(new URL('../../components/cloth/tearing-cloth/react.tsx', import.meta.url));
const built = buildSync({ entryPoints: [source], bundle: true, write: false, format: 'cjs', platform: 'node', external: ['react', 'react/jsx-runtime'], jsx: 'automatic' }).outputFiles[0]!.text;
const loaded = { exports: {} as { createWeave: Create } };
new Function('module', 'exports', 'require', built)(loaded, loaded.exports, createRequire(import.meta.url));
const { createWeave } = loaded.exports;

const FRAME = 1000 / 60;
export const PULLS = [
  [590, 250, 520, 405],
  [760, 295, 590, 640],
  [300, 250, 200, 600],
  [600, 250, 900, 650],
  [450, 300, 450, 700],
  [250, 300, 500, 720],
  [800, 300, 500, 700],
  [200, 200, 700, 650],
] as const;

export function hang(width: number, height: number, strength = 1, nick = true) {
  const cell = Math.max(11, Math.min(17, Math.sqrt((width * height) / 5900)));
  const weave = createWeave(width, height, cell, () => ({ strength, weave: 2.1, weight: 1, wind: 1, fray: 1, slack: 0.012 }));
  const tall = width < height;
  const long = tall ? width * 0.25 : width * 0.105;
  if (nick) weave.slit((tall ? 0.63 : 0.78) * width, (tall ? 0.165 : 0.235) * height, long, long * 0.5);
  let clock = 0;
  const wait = (steps: number) => {
    for (let n = 0; n < steps; n++) weave.step((clock += FRAME));
  };
  const pull = (x: number, y: number, toX: number, toY: number) => {
    const hand = weave.grab(x, y);
    if (!hand) return;
    for (let n = 1; n <= 50; n++) {
      const s = Math.min(1, n / 30);
      [hand.x, hand.y] = [x + (toX - x) * s, y + (toY - y) * s];
      wait(1);
    }
    weave.letGo(hand);
  };
  wait(20);
  return { weave, wait, pull, cell };
}

export function fallsInTime(width: number, height: number) {
  const { weave, wait, pull } = hang(width, height);
  const [across, down] = [width / 1024, height / 768];
  let fell = 0;
  for (const [index, [x, y, toX, toY]] of PULLS.entries()) {
    pull(x * across, y * down, toX * across, toY * down);
    wait(2);
    const [torn, tacks] = [weave.shed, weave.tacked().length];
    if (weave.drop !== 'none') {
      fell = index + 1;
      break;
    }
    wait(178);
    assert.equal(weave.shed, torn, `pull ${index + 1}: the tear went on by itself`);
    assert.equal(weave.tacked().length, tacks, `pull ${index + 1}: a tack popped by itself`);
    const open = weave.share();
    if (index === 0) assert.ok(open < 0.05, `${open} open after the first pull`);
    if (index === 1) assert.ok(open < 0.2, `${open} open after the second pull`);
  }
  assert.ok(fell === 5 || fell === 6, `it came down at pull ${fell}`);
  for (let n = 0; n < 9 && weave.drop !== 'gone'; n++) wait(50);
  assert.equal(weave.drop, 'gone');
  assert.equal(weave.share(), 1);
}
