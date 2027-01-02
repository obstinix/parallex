import { type CSSProperties, useState } from 'react';
import { TapeMeasure } from './react.tsx';

const css = `
.angler { display: grid; justify-items: center; width: min(540px, 94vw); font-size: 20px; }
.angler-fish { position: relative; width: min(470px, 100%); height: 92px; }
.angler-fish svg { position: absolute; bottom: 0; right: 30.6%; width: calc(var(--long) * 1.0213%); min-width: 4px; height: 84px; overflow: visible; fill: #1d4e9e; }
.angler-fish circle { fill: #f2ead8; }
.angler p { min-height: 1.5em; margin: 2px 0 0; font-weight: 560; text-align: center; }
`;

const said = (long: number) => {
  const lines: [number, string][] = [[1, 'No fish.'], [12, 'That was the bait.'], [25, 'A small one. You let it go.'], [40, 'You should have seen it.'], [55, 'It was this big.'], [60, 'It pulled the boat.'], [Infinity, 'It was the boat.']];
  return lines.find(([most]) => long < most)![1];
};

export function Demo(props: object) {
  const [long, setLong] = useState(40);
  return (
    <div className="angler">
      <style>{css}</style>
      <div className="angler-fish" style={{ '--long': long } as CSSProperties} aria-hidden="true">
        <svg viewBox="0 0 100 60" preserveAspectRatio="none">
          <path d="M0 30C16 6 46 2 72 22L100 4c-6 18-6 34 0 52L72 38C46 58 16 54 0 30Z" />
          <circle cx="16" cy="25" r="3.4" />
        </svg>
      </div>
      <TapeMeasure label="How big the fish was" {...props} start={40} onChange={setLong} />
      <p role="status">{said(long)}</p>
    </div>
  );
}
