import { DragHint } from './react.tsx';

const peaks: [string, number, number][] = [
  ['Ben Aird', 260, 731],
  ['The Anvil', 640, 1044],
  ['Little Anvil', 865, 866],
  ['Cold Shoulder', 1290, 1187],
  ['Stac Mhor', 1700, 912],
  ['Widow’s Chair', 2080, 1271],
  ['Ben Lorne', 2520, 803],
];
const wide = 2800;

const rough = (x: number, seed: number) => Math.sin(x * 0.021 + seed) * 9 + Math.sin(x * 0.057 + seed * 2) * 6 + Math.sin(x * 0.13 + seed * 3) * 3.5 + Math.sin(x * 0.31 + seed) * 1.8;

function crest(x: number) {
  let high = 60;
  for (const [, at, metres] of peaks) {
    const top = metres * 0.24;
    const far = Math.abs(x - at);
    high = Math.max(high, top - far * (0.62 + (at % 7) * 0.03) + Math.min(0, 14 - far) * 0.08);
  }
  return high;
}

const outline = (height: (x: number) => number) => {
  const line = Array.from({ length: wide / 7 + 1 }, (_, i) => `${i * 7} ${(420 - height(i * 7)).toFixed(1)}`);
  return `M0 560L${line.join('L')}L${wide} 560Z`;
};

const gullies = peaks
  .flatMap(([, at, metres]) =>
    Array.from({ length: 11 }, (_, i) => {
      const side = (i - 5) * 13;
      const top = 420 - crest(at + side) + 5 + Math.abs(i - 5) * 2;
      const long = metres * 0.05 + ((i * 37) % 23);
      return `M${at + side} ${top.toFixed(1)}l${(side * 0.16 + ((i * 13) % 5) - 2).toFixed(1)} ${(long * 0.5).toFixed(1)}l${(side * 0.1 - 2).toFixed(1)} ${(long * 0.5).toFixed(1)}`;
    }),
  )
  .join('');

const ridge = `
  <path d="${outline((x) => 110 + Math.sin(x * 0.0061 + 2) * 46 + Math.sin(x * 0.017) * 20 + rough(x, 4) * 0.7)}" class="far"/>
  <path d="${outline((x) => crest(x) + (crest(x) > 62 ? rough(x, 1) * 0.55 : rough(x, 1)))}" class="near"/>
  <path d="${gullies}" class="gully"/>
  <path d="${outline((x) => 34 + Math.sin(x * 0.0042 + 1) * 20 + rough(x, 7) * 0.5)}" class="moor"/>
  ${peaks.map(([name, at, metres]) => `<path d="M${at} ${(400 - crest(at)).toFixed(0)}V${(372 - crest(at)).toFixed(0)}" class="pin"/><text x="${at}" y="${(346 - crest(at)).toFixed(0)}">${name}</text><text x="${at}" y="${(364 - crest(at)).toFixed(0)}" class="height">${metres.toLocaleString('en')} m</text>`).join('')}`;

const css = `
.view { width: 100%; height: 100vh; }
.view svg.hills { display: block; width: auto; height: 100%; min-height: 300px; }
.hills .far { fill: var(--border); }
.hills .near { fill: var(--slate); }
.hills .moor { fill: var(--foreground); }
.hills .gully { fill: none; stroke: var(--card); stroke-width: 2; stroke-linecap: round; opacity: 0.55; }
.hills .pin { stroke: var(--foreground); stroke-width: 1.5; }
.hills text { fill: var(--foreground); font-size: 17px; font-weight: 600; text-anchor: middle; }
.hills .height { font-size: 15px; font-weight: 450; }
`;

export const Demo = (props: object) => (
  <div className="view">
    <style>{css}</style>
    <DragHint label="The hills from Harlow Point, west to east" {...props}>
      <svg className="hills" viewBox="0 20 2800 500" role="img" aria-label={peaks.map(([name, , metres]) => `${name}, ${metres} metres`).join('. ')} dangerouslySetInnerHTML={{ __html: ridge }} />
    </DragHint>
  </div>
);
