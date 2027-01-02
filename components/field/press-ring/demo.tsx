import { useState } from 'react';
import { PressRing } from './react.tsx';

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

const css = `
.shed { width: 100%; height: 100vh; }
.pad { display: grid; grid-template-columns: repeat(3, 76px); gap: 14px; }
.pad output { grid-column: 1 / -1; height: 52px; font-size: 40px; font-weight: 620; font-stretch: 84%; letter-spacing: -0.03em; line-height: 52px; text-align: center; font-variant-numeric: tabular-nums; background: var(--background); border-radius: 12px; }
.pad button { height: 76px; padding: 0; border: 0; border-radius: 50%; background: var(--card); color: inherit; font: inherit; font-size: 28px; font-weight: 600; cursor: pointer; transition: background-color 120ms, color 120ms; }
.pad button:active { background: var(--foreground); color: var(--card); }
.pad button:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.pad button:last-child { grid-column: 2; }
@media (hover: hover) {
  .pad button:hover {
    background-color: color-mix(in srgb, var(--background, #dde1e5), var(--foreground, #14171c) 12%);
  }
}
`;

export function Demo(props: object) {
  const [typed, setTyped] = useState('');
  const shown = typed === '4182' ? 'Open' : typed.length === 4 ? 'Not that one' : typed || 'Boat shed 3';
  return (
    <div className="shed">
      <style>{css}</style>
      <PressRing {...props}>
        <div className="pad" role="group" aria-label="Code for boat shed 3">
          <output>{shown}</output>
          {keys.map((key) => (
            <button key={key} type="button" data-rings={Number(key) || 10} onClick={() => setTyped(typed.length === 4 ? key : typed + key)}>{key}</button>
          ))}
        </div>
      </PressRing>
    </div>
  );
}
