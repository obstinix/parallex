import { useState } from 'react';
import { ImageSequence } from './react.tsx';

const slices = 60;
const chance = (seed: number) => {
  const wild = Math.sin(seed * 127.1) * 43758.5453;
  return wild - Math.floor(wild);
};
const edges = Array.from({ length: 11 }, (_, i) => (i / 11) * 2 * Math.PI + (chance(i + 3) - 0.5) * 0.14);
const pips: [number, number, number][] = [
  [2, -0.35, 66],
  [5, 0.1, 58],
  [6, 0.3, 74],
  [9, 0.02, 62],
  [10, 0.5, 55],
];
const depthOf = (index: number) => -0.95 + (index / (slices - 1)) * 1.9;
const pipsIn = (index: number) => pips.filter(([, deep]) => Math.abs(depthOf(index) - deep) < 0.17).length;

function slice(index: number) {
  const deep = depthOf(index);
  const rind = 290 * Math.sqrt(1 - deep * deep);
  const flesh = Math.abs(deep) < 0.9 ? 264 * Math.sqrt(1 - (deep / 0.9) ** 2) : 0;
  const at = (angle: number, far: number) => `${(Math.cos(angle) * far).toFixed(1)} ${(Math.sin(angle) * far).toFixed(1)}`;
  const core = 13 + Math.abs(deep) * 12;
  const wedges = edges.map((from, i) => {
    const sway = Math.sin(deep * 3 + i) * 0.05;
    const to = (edges[i + 1] ?? edges[0]! + 2 * Math.PI) + Math.sin(deep * 3 + ((i + 1) % 11)) * 0.05;
    const start = from + sway;
    const middle = (start + to) / 2;
    if (flesh < 46) return '';
    const inset = 9 / flesh;
    const drops = Array.from({ length: 16 }, (_, n) => {
      const seed = i * 31 + n * 7;
      const born = chance(seed) * 2.2 - 1.1;
      const size = 1 - ((deep - born) / 0.3) ** 2;
      const far = (0.3 + 0.62 * chance(seed + 1)) * flesh;
      const angle = start + (to - start) * (0.2 + 0.6 * chance(seed + 2));
      return size > 0 && flesh > 130 && far > core + 20 ? `<path d="M${at(angle, far - 15 * size)}L${at(angle + 0.02, far + 15 * size)}" stroke-width="${(7 * Math.sqrt(size)).toFixed(1)}"/>` : '';
    }).join('');
    const seeds = pips
      .filter(([segment]) => segment === i)
      .map(([, born, far]) => {
        const size = 1 - ((deep - born) / 0.17) ** 2;
        return size > 0 && flesh > far + 30 ? `<ellipse rx="${(17 * Math.sqrt(size)).toFixed(1)}" ry="${(8.5 * Math.sqrt(size)).toFixed(1)}" transform="translate(${at(middle, far)}) rotate(${((middle * 180) / Math.PI).toFixed(1)})" fill="#f0e8d8" stroke="#a8692a" stroke-width="3"/>` : '';
      })
      .join('');
    const outer = flesh - 9;
    return `<path d="M${at(middle, core + 14)}L${at(start + inset + 0.02, outer)}A${outer.toFixed(1)} ${outer.toFixed(1)} 0 0 1 ${at(to - inset - 0.02, outer)}Z" fill="#dc8f35" stroke="#dc8f35" stroke-width="9" stroke-linejoin="round"/><g stroke="#ecb15c" stroke-linecap="round">${drops}</g>${seeds}`;
  });
  const pores = Array.from({ length: 46 }, (_, n) => {
    const angle = chance(n) * 2 * Math.PI;
    const far = Math.sqrt(chance(n + 90)) * (rind - 8);
    return flesh < 46 ? `<circle cx="${(Math.cos(angle) * far).toFixed(1)}" cy="${(Math.sin(angle) * far).toFixed(1)}" r="2.4"/>` : '';
  }).join('');
  const inner = flesh ? `<circle r="${(rind - 9).toFixed(1)}" fill="#f0e8d8"/>` : '';
  return `<svg width="600" height="600" viewBox="-300 -300 600 600"><circle r="${rind.toFixed(1)}" fill="#c8702a"/>${inner}<g fill="#a4551c">${pores}</g>${wedges.join('')}</svg>`;
}

function cutOrange() {
  const board = document.createElement('div');
  return Array.from({ length: slices }, (_, index) => {
    board.innerHTML = slice(index);
    return `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(board.firstElementChild!))}`;
  });
}

const noted = (index: number) => {
  const count = pipsIn(index);
  if (index < 4) return 'Mostly peel.';
  if (index > slices - 5) return 'Peel again. That was the orange.';
  return count ? `${['', 'One pip', 'Two pips', 'Three pips'][count]}.` : 'No pips.';
};

const css = `
.fruit { width: 100%; height: 100vh; overflow-y: auto; container-type: size; color: var(--foreground); scrollbar-width: none; }
.fruit:focus-visible { outline: 2px solid var(--ring); outline-offset: -4px; }
.fruit .film-frame { inset: auto; top: 50%; right: max(-8cqh, -14cqw); width: min(112cqh, 128cqw); height: min(112cqh, 128cqw); translate: 0 -50%; }
@container (max-aspect-ratio: 1/1) { .fruit .film-frame { top: 33cqh; right: 0; width: 100cqw; height: 100cqw; } }
.fruit-said { position: absolute; bottom: max(18px, 5cqh); left: max(20px, 5cqw); margin: 0; }
.fruit-said b { display: block; font-size: clamp(110px, 34cqmin, 300px); font-weight: 640; font-stretch: 78%; letter-spacing: -0.06em; line-height: 0.78; font-variant-numeric: tabular-nums; }
.fruit-said span { display: inline-block; margin-top: 0.9em; padding: 0.3em 0.7em 0.36em; border-radius: 8px; background: var(--foreground); color: var(--card); font-size: 17px; line-height: 1.25; }
`;

export function Demo(props: object) {
  const [at, setAt] = useState(0);
  const [orange] = useState(cutOrange);
  return (
    <div className="fruit" tabIndex={0} role="region" aria-label="An orange in sixty slices">
      <style>{css}</style>
      <ImageSequence label="A slice of an orange" {...props} frames={orange} onFrame={setAt}>
        <p className="fruit-said">
          <b>{at + 1}</b>
          <span>of 60 slices. {noted(at)}</span>
        </p>
      </ImageSequence>
    </div>
  );
}
