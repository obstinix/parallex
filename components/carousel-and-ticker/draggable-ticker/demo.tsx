import { DraggableTicker } from './react.tsx';

const tides: [string, string, number][] = [
  ['Harlow Point', '04:12', 3.1],
  ['Skerrow', '04:40', 2.6],
  ['Saint Orrin', '05:07', 4.4],
  ['Low Ferry', '05:31', 1.2],
  ['Tern Rock', '06:02', 3.8],
];

const css = `
.tides { width: 100%; }
.tides .ticker-hold { margin-left: 24px; }
.tide { display: flex; align-items: center; gap: 0.22em; padding: 0.1em 0.3em 0.14em 0; font-size: clamp(64px, 13vw, 168px); font-weight: 640; font-stretch: 82%; letter-spacing: -0.05em; line-height: 1; white-space: nowrap; }
.tide time { font-weight: 300; font-stretch: 78%; font-variant-numeric: tabular-nums; }
.tide svg { flex: none; width: 1.1em; height: 0.72em; }
`;

const wave = (height: number) => {
  const y = 64 - height * 11;
  return `M0 72V${y}q12 -${6 + height * 2} 24 0t24 0t24 0t24 0t24 0V72Z`;
};

export const Demo = (props: object) => (
  <div className="tides">
    <style>{css}</style>
    <DraggableTicker label="High water this morning" {...props}>
      {tides.map(([place, time, height]) => (
        <span key={place} className="tide">
          {place} <time>{time}</time>
          <svg viewBox="0 0 110 72" role="img" aria-label={`${height} metres`}><path d={wave(height)} fill="currentColor" /></svg>
        </span>
      ))}
    </DraggableTicker>
  </div>
);
