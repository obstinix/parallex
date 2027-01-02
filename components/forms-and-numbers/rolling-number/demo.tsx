import { useState } from 'react';
import { RollingNumber } from './react.tsx';

const uses: [string, number][] = [['Fill a glass', 0.3], ['Flush', 6], ['Run a bath', 140]];

const css = `
.meter { display: grid; gap: 20px; width: min-content; }
.meter-face { font-size: clamp(40px, 18vw, 112px); font-weight: 600; font-stretch: 88%; }
.meter p { display: flex; justify-content: space-between; margin: 0; font-size: 16px; white-space: nowrap; }
.meter div { display: flex; flex-wrap: wrap; gap: 8px; }
.meter button { min-height: 44px; padding: 0 16px; border: 0; border-radius: 10px; background: var(--card); color: inherit; font: inherit; font-size: 16px; cursor: pointer; }
.meter button:active { background: var(--border); }
.meter button:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
@media (hover: hover) {
  .meter button:hover {
    background-color: color-mix(in srgb, var(--background, #dde1e5), var(--foreground, #14171c) 12%);
  }
}
.meter button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.meter button:active {
  scale: 0.95;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .meter button {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const [litres, setLitres] = useState(39999.8);
  return (
    <div className="meter">
      <style>{css}</style>
      <p>
        <span>Cold water, 14 Tallow Lane</span>
        <span>litres</span>
      </p>
      <div className="meter-face">
        <RollingNumber label="litres" {...props} value={litres} />
      </div>
      <div>
        {uses.map(([name, much]) => (
          <button key={name} type="button" onClick={() => setLitres(litres + much)}>{name}</button>
        ))}
        <button type="button" onClick={() => setLitres(39999.8)}>Back to this morning</button>
      </div>
    </div>
  );
}
