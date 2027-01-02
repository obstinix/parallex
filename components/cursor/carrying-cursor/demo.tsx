import { useState } from 'react';
import { CarryingCursor } from './react.tsx';

const cutlery: [string, string, string][] = [
  ['knife', 'The knife', 'M26 4q16 10 16 44v46q0 6-8 7l2 72q0 13-9 13t-9-13V4Z'],
  ['fork', 'The fork', 'M12 4v44q0 15 11 18l-4 108q0 12 8 12t8-12L31 66q11-3 11-18V4h-6v36h-5V4h-8v36h-5V4Z'],
  ['spoon', 'The spoon', 'M27 4q17 0 17 28 0 26-12 31l4 111q0 12-9 12t-9-12l4-111Q10 58 10 32 10 4 27 4Z'],
  ['whisk', 'The whisk', 'M27 2q20 4 20 44 0 30-15 42v4l3 82q0 12-8 12t-8-12l3-82v-4Q7 76 7 46 7 6 27 2Zm0 8q-12 8-12 36t12 38q12-10 12-38T27 10Zm-3 2h6v70h-6Z'],
];

const drawing = (shape: string) => (
  <svg viewBox="0 0 54 190" aria-hidden="true">
    <path d={shape} fillRule="evenodd" />
  </svg>
);
const items = cutlery.map(([id, name, shape]) => ({ id, name, picture: drawing(shape) }));
const places = ['fork', 'spoon', 'whisk', 'knife'].map((id) => {
  const [, name, shape] = cutlery.find((each) => each[0] === id)!;
  return { id, name: `its place, where ${name.toLowerCase()} goes`, takes: [id], picture: drawing(shape) };
});

const css = `
.kitchen { width: min(520px, 92vw); }
.kitchen p { min-height: 1.5em; margin: 18px 0 0; text-align: center; }
.kitchen svg { display: block; width: clamp(40px, 11vw, 54px); height: auto; fill: currentColor; }
.carry-table, .carry-places { display: grid; grid-template-columns: repeat(4, 1fr); }
.carry-table { padding-bottom: 26px; }
.carry-places { padding: 22px 10px; border-radius: 18px; background: var(--foreground); }
.carry-places svg { fill: none; stroke: var(--card); stroke-width: 1.5; stroke-dasharray: 3 5; opacity: 0.55; }
.carry-places [data-taken] svg { opacity: 0; }
.carry-places [data-over][data-fits] svg { stroke-dasharray: none; opacity: 1; }
.carry-item { color: var(--slate); }
.carry-item[data-placed] { color: var(--card); }
`;

export function Demo(props: object) {
  const [done, setDone] = useState<string[]>([]);
  return (
    <div className="kitchen">
      <style>{css}</style>
      <CarryingCursor label="Put the cutlery away" {...props} items={items} places={places} onPlace={(item) => setDone((now) => (now.includes(item) ? now : [...now, item]))} />
      <p>{done.length === 4 ? 'The drawer closes. It has not done that in years.' : 'Four things for the drawer'}</p>
    </div>
  );
}
