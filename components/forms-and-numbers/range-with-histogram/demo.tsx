import { useState } from 'react';
import { RangeWithHistogram, type Span } from './react.tsx';

const sofas = [1, 2, 2, 4, 5, 8, 12, 15, 21, 26, 24, 28, 31, 27, 29, 22, 18, 19, 14, 9, 11, 7, 5, 3, 4, 2, 1, 2, 0, 1];
const [shortest, longest] = [120, 320];
const fitting = ([low, high]: [number, number]) => sofas.reduce((sum, count, index) => {
  const middle = shortest + ((index + 0.5) / sofas.length) * (longest - shortest);
  return sum + (middle >= low && middle <= high ? count : 0);
}, 0);
const inCentimetres = (number: number) => `${number} centimetres`;
const advice = ([low, high]: [number, number]) => (high < 150 ? 'That is a chair.' : low > 270 ? 'None of these fit in the lift.' : low === high ? 'You know what you want.' : 'Up to 210 fit in the lift, standing up.');

const css = `
.sofas { --accent: var(--plum); width: min(620px, 84vw); }
.sofas h2 { display: flex; align-items: baseline; justify-content: space-between; margin: 0 0 30px; font-size: clamp(38px, 8.4vw, 72px); font-weight: 640; font-stretch: 80%; letter-spacing: -0.05em; line-height: 0.9; font-variant-numeric: tabular-nums; }
.sofas .spread-track { height: 92px; }
.sofas .spread-fill { top: 0; height: 58px; border-radius: 9px 9px 0 0; background: linear-gradient(rgb(0 0 0 / 0.24) 0 3px, transparent 0) 0 30px / 100% 3px no-repeat, var(--accent); }
.sofas .spread-fill::after { position: absolute; right: 2px; bottom: -11px; left: 2px; height: 11px; background: linear-gradient(90deg, var(--foreground) 9px, transparent 0 calc(100% - 9px), var(--foreground) 0); content: ''; }
.sofas .spread-thumb { top: -12px; left: -17px; width: 34px; height: 70px; border-radius: 17px 17px 7px 7px; background: color-mix(in srgb, var(--accent) 86%, #000); }
.sofas p { display: flex; justify-content: space-between; gap: 20px; margin: 4px 0 0; font-size: 18px; line-height: 1.3; }
.sofas p b { flex: none; font-weight: 600; font-variant-numeric: tabular-nums; }
`;

export function Demo(props: object) {
  const [value, setValue] = useState<Span>([160, 225]);
  return (
    <div className="sofas">
      <style>{css}</style>
      <h2>
        <span>{fitting(value)} sofas</span>
      </h2>
      <RangeWithHistogram label="Length of the sofa" {...props} counts={sofas} from={shortest} to={longest} value={value} onChange={setValue} say={inCentimetres} />
      <p>
        <span>{advice(value)}</span>
        <b>{value[0]} to {value[1]} cm</b>
      </p>
    </div>
  );
}
