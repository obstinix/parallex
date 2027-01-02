import { type CSSProperties, useState } from 'react';
import { SortableList } from './react.tsx';

const steps = ['Heat to cherry red', 'Temper to straw', 'Quench in oil', 'Grind the bevel', 'Hone the edge'];

const outcomes = {
  soft: ['There is nothing to quench yet. The steel stays soft.', 'var(--border, #b4bbc3)'],
  brittle: ['Tempered before it was hard. It chips at the first knot.', 'var(--foreground, #14171c)'],
  burnt: ['Honed first and put in the fire after. The edge is gone.', 'var(--bronze, #9a4f2b)'],
  blue: ['Ground once it was hard. The thin edge overheats and turns blue.', 'var(--peacock, #1d4e9e)'],
  right: ['Straw at the edge, about 230°. It will hold.', 'var(--straw, #c9973a)'],
};

function outcome(order: string[]) {
  const [grind, heat, quench, temper, hone] = ['Grind', 'Heat', 'Quench', 'Temper', 'Hone'].map((word) => order.findIndex((step) => step.startsWith(word))) as [number, number, number, number, number];
  if (quench < heat) return outcomes.soft;
  if (temper < quench) return outcomes.brittle;
  if (hone < temper) return outcomes.burnt;
  if (grind > heat) return outcomes.blue;
  return outcomes.right;
}

const css = `
.bench { display: grid; gap: 22px; width: min(430px, 92vw); }
.bench svg { display: block; width: 100%; height: auto; overflow: visible; }
.bench .steel { fill: var(--slate); }
.bench .handle { fill: var(--foreground); }
.bench .edge { fill: var(--edge); transition: fill 400ms; }
.bench p { min-height: 3em; margin: 0; font-size: 17px; line-height: 1.5; text-wrap: balance; }
@media (prefers-reduced-motion: reduce) {
  .bench .edge { transition: none; }
}
`;

export function Demo(props: object) {
  const [order, setOrder] = useState(steps);
  const [text, edge] = outcome(order);
  return (
    <div className="bench" style={{ '--edge': edge } as CSSProperties}>
      <style>{css}</style>
      <svg viewBox="0 0 430 52" aria-hidden="true">
        <path d="M0 14q0-6 6-6h10v36H6q-6 0-6-6ZM20 9c40-6 86-4 122 4v26c-36 8-82 10-122 4Z" className="handle" />
        <path d="M146 11h12v30h-12ZM162 18l30-4v24l-30-4ZM192 12h170v28H192Z" className="steel" />
        <path d="M364 12h20l46 28h-66Z" className="edge" />
      </svg>
      <SortableList label="Hardening a chisel, in order" items={steps} width="100%" {...props} onOrderChange={setOrder} />
      <p>{text}</p>
    </div>
  );
}
