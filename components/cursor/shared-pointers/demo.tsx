import { useEffect, useState } from 'react';
import { SharedPointers } from './react.tsx';

const walkers = [
  { id: 'ines', name: 'Ines', colour: 'var(--bronze)', way: [[0.12, 0.2], [0.24, 0.34], [0.3, 0.66], [0.52, 0.72], [0.66, 0.5], [0.58, 0.28], [0.7, 0.2]] },
  { id: 'tomas', name: 'Tomas', colour: 'var(--plum)', way: [[0.86, 0.82], [0.74, 0.62], [0.82, 0.36], [0.6, 0.2], [0.4, 0.3], [0.34, 0.5], [0.27, 0.7]] },
  { id: 'yuki', name: 'Yuki', colour: 'var(--peacock)', way: [[0.5, 0.9], [0.46, 0.66], [0.2, 0.56], [0.14, 0.34], [0.36, 0.16], [0.62, 0.34], [0.48, 0.56]] },
];
const walk = 7200;

function whereAt(way: number[][], share: number) {
  const along = Math.min(0.9999, Math.max(0, share)) * (way.length - 1);
  const [i, t] = [Math.floor(along), along % 1];
  const point = (index: number) => way[Math.min(way.length - 1, Math.max(0, index))]!;
  const [a, b, c, d] = [point(i - 1), point(i), point(i + 1), point(i + 2)];
  const ease = t * t * (3 - 2 * t);
  const curve = (k: number) => b[k]! + 0.5 * ease * (c[k]! - a[k]! + ease * (2 * a[k]! - 5 * b[k]! + 4 * c[k]! - d[k]! + ease * (3 * (b[k]! - c[k]!) + d[k]! - a[k]!)));
  return { x: curve(0), y: curve(1) };
}

const peersAt = (time: number) => walkers.map(({ way, ...peer }, index) => ({ ...peer, ...whereAt(way, (time - index * 350) / walk) }));

const trees = [[70, 60, 34], [128, 96, 26], [640, 70, 40], [700, 130, 30], [590, 120, 24], [90, 360, 38], [160, 396, 28], [660, 380, 44], [590, 408, 26], [330, 60, 26]] as const;
const park = `
  <path d="M-20 250C120 230 180 120 330 150S520 330 800 250M330 150C350 240 300 360 380 480" class="walk"/>
  <path d="M440 250c-44-10-62 20-56 48 8 36 70 46 108 26 34-18 22-62-52-74Z" class="pond"/>
  ${trees.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="tree"/><path d="${Array.from({ length: 9 }, (_, i) => `M${x} ${y}L${(x + Math.cos(i * 0.7 + x) * r * 0.72).toFixed(1)} ${(y + Math.sin(i * 0.7 + x) * r * 0.72).toFixed(1)}`).join('')}" class="branch"/>`).join('')}`;

const css = `
.meeting { width: min(820px, 94vw, 136vh); }
.meeting-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 20px; margin-bottom: 14px; }
.meeting h2 { margin: 0; font-size: clamp(24px, 4vw, 34px); font-weight: 600; font-stretch: 86%; letter-spacing: -0.035em; line-height: 1; }
.meeting .plan { display: block; width: 100%; height: auto; border-radius: 18px; background: var(--card); }
.meeting .walk { fill: none; stroke: var(--background); stroke-width: 26; }
.meeting .pond { fill: var(--border); }
.meeting .tree { fill: none; stroke: var(--slate); stroke-width: 1.5; }
.meeting .branch { stroke: var(--slate); stroke-width: 1.2; }
.meeting button { min-height: 44px; padding: 0 16px; border: 0; border-radius: 10px; background: var(--card); color: inherit; font: inherit; font-size: 16px; cursor: pointer; }
.meeting button[aria-pressed='true'] { background: var(--foreground); color: var(--card); }
.meeting button:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.meeting-top div { display: flex; gap: 8px; }
.meeting button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.meeting button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .meeting button:hover {
    background-color: color-mix(in srgb, var(--background, #dde1e5), var(--foreground, #14171c) 12%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .meeting button {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const [peers, setPeers] = useState(() => peersAt(0));
  const [asked, setAsked] = useState(0);
  const [raw, setRaw] = useState(false);

  useEffect(() => {
    if (!asked) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setPeers(peersAt(walk * 2));
    const began = performance.now();
    const line = setInterval(() => {
      const time = performance.now() - began;
      setPeers(peersAt(time));
      if (time > walk + 900) clearInterval(line);
    }, 260);
    return () => clearInterval(line);
  }, [asked]);

  return (
    <div className="meeting">
      <style>{css}</style>
      <div className="meeting-top">
        <h2>Where should the bench go?</h2>
        <div>
          <button type="button" onClick={() => setAsked(asked + 1)}>Ask them</button>
          <button type="button" aria-pressed={raw} onClick={() => setRaw(!raw)}>Show it as it arrives</button>
        </div>
      </div>
      <SharedPointers {...props} raw={raw} peers={peers}>
        <svg className="plan" viewBox="0 0 760 460" role="img" aria-label="Plan of a small park with a pond" dangerouslySetInnerHTML={{ __html: park }} />
      </SharedPointers>
    </div>
  );
}
