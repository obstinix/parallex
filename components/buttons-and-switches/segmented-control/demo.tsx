import { useRef, useState } from 'react';
import { SegmentedControl } from './react.tsx';

const strengths = ['No milk', 'A drop', 'Milk', 'Just milk'];
const remarks = ['You can see the bottom. The bottom is brown.', 'Ines approves.', 'Ask Piet what he calls this.', 'This is not tea.'];
const teas = ['#5a2410', '#93502a', '#cf9c6c', '#f3ead9'];
const mixTea = (place: number) => {
  const from = Math.min(2, Math.floor(place));
  return `color-mix(in oklab, ${teas[from + 1]} ${((place - from) * 100).toFixed(1)}%, ${teas[from]})`;
};
const swirl = '<path d="M150 92a58 58 0 1 1-52 84M150 124a26 26 0 1 0 25 20" fill="none" stroke="#f3ead9" stroke-width="9" stroke-linecap="round"/>';

const css = `
.tea { display: grid; justify-items: center; gap: clamp(16px, 4vh, 30px); width: min(480px, 92vw); font-size: 16px; }
.tea > svg { display: block; width: min(300px, 62vw, 52vh); overflow: visible; }
.tea-swirl { transform-box: fill-box; transform-origin: 50% 50%; rotate: calc(var(--place, 1) * 150deg); opacity: var(--swirl, 0); }
.tea p { margin: 0; min-height: 1.3em; font-size: 18px; text-align: center; }
@media (max-width: 420px) { .tea { font-size: 15px; } }
`;

export function Demo(props: object) {
  const cup = useRef<SVGSVGElement>(null);
  const [value, setValue] = useState('A drop');
  return (
    <div className="tea">
      <style>{css}</style>
      <svg ref={cup} viewBox="0 0 330 300" role="img" aria-label="A cup of tea from above">
        <circle cx="150" cy="150" r="148" fill="var(--card)" />
        <circle cx="150" cy="150" r="104" fill="none" stroke="var(--background)" strokeWidth="4" />
        <path d="M252 128h44a22 22 0 0 1 0 44h-44Z" fill="var(--peacock)" />
        <circle cx="150" cy="150" r="106" fill="var(--peacock)" />
        <circle cx="150" cy="150" r="92" className="tea-liquid" />
        <g className="tea-swirl" dangerouslySetInnerHTML={{ __html: swirl }} />
      </svg>
      <SegmentedControl
        label="How do you take it?"
        {...props}
        options={strengths}
        value={value}
        onChange={setValue}
        onMove={(place) => {
          const near = Math.abs(place - Math.round(place));
          cup.current!.querySelector<SVGElement>('.tea-liquid')!.style.fill = mixTea(place);
          cup.current!.style.setProperty('--place', String(place));
          cup.current!.style.setProperty('--swirl', (near * 1.5).toFixed(3));
        }}
      />
      <p>{remarks[strengths.indexOf(value)]}</p>
    </div>
  );
}
