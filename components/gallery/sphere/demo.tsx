import { useState } from 'react';
import { Sphere } from './react.tsx';

const islands = ['Skerrow', 'Ormsay', 'Little Hale', 'Vatra', 'Tern Rock', 'Uist Sound', 'Corran', 'Fleet'];
const lines = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join('');

const motifs: ((n: number) => string)[] = [
  (n) => lines(6 + n, (i) => `M6 ${46 - i * 4.4}q10.5 -${6 + n} 21 0t21 0`),
  (n) => lines(14 + n * 2, (i) => {
    const a = (i / (14 + n * 2)) * 6.2832;
    return `M${27 + Math.cos(a) * 8} ${31 + Math.sin(a) * 8}L${27 + Math.cos(a) * 20} ${31 + Math.sin(a) * 20}`;
  }),
  (n) => lines(7, (i) => `M6 ${18 + i * 5}l10.5 -${4 + n}l10.5 ${4 + n}l10.5 -${4 + n}l10.5 ${4 + n}`),
  (n) => lines(5 + n, (i) => `M${24 - 3 * i} 50a${3 * i + 3} ${3.4 * i + 4} 0 0 1 ${6 * i + 6} 0`),
  (n) => lines(6, (i) => lines(4, (j) => `M${9 + j * 10.5 + (i % 2) * 5} ${14 + i * 7}a4 ${3 + n * 0.5} 0 0 1 8 0`)),
  (n) => `M27 52V${18 - n}` + lines(5, (i) => `M27 ${48 - i * 7}q-${14 - i * 2} -2 -${14 - i * 2} -9M27 ${48 - i * 7}q${14 - i * 2} -2 ${14 - i * 2} -9`),
];

const stamps = Array.from({ length: 64 }, (_, i) => ({
  island: islands[(i * 5) % islands.length]!,
  pence: [1, 2, 5, 9, 12, 20][(i * 7) % 6]!,
  path: motifs[i % motifs.length]!(Math.floor(i / motifs.length) % 5),
  dark: i % 5 === 2,
}));

const css = `
.stamps { display: grid; justify-items: center; gap: 18px; }
.stamps p { margin: 0; font-size: 16px; font-variant-numeric: tabular-nums; min-height: 24px; }
.stamp { display: block; width: 100%; height: auto; }
.stamp text { font: 700 8px 'Mona Sans', system-ui, sans-serif; }
`;

function Stamp({ island, pence, path, dark }: (typeof stamps)[number]) {
  return (
    <svg className="stamp" viewBox="0 0 54 68" role="img" aria-label={`${island}, ${pence} pence`}>
      <rect x="1.5" y="1.5" width="51" height="65" fill={dark ? 'var(--foreground)' : 'var(--card)'} stroke="var(--background)" strokeWidth="3.4" strokeDasharray="0 4.27" strokeLinecap="round" />
      <path d={path} fill="none" stroke={dark ? 'var(--card)' : 'currentColor'} strokeWidth="1.7" />
      <text x="48" y="62" textAnchor="end" fill={dark ? 'var(--card)' : 'currentColor'}>{pence}</text>
    </svg>
  );
}

export function Demo(props: object) {
  const [at, setAt] = useState(-1);
  const stamp = stamps[at];
  return (
    <div className="stamps">
      <style>{css}</style>
      <Sphere label="Stamps of the outer islands" size="min(470px, 88vw)" {...props} onChoose={setAt}>
        {stamps.map((each, index) => (
          <Stamp key={index} {...each} />
        ))}
      </Sphere>
      <p role="status">{stamp ? `${stamp.island}, ${stamp.pence}p` : 'Sixty-four stamps. Spin, or press one.'}</p>
    </div>
  );
}
