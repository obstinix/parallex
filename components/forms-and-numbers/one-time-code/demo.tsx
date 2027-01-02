import { useState } from 'react';
import { OneTimeCode } from './react.tsx';

const hints = ['Piet chose the code himself. It is 1234.', 'No. 1234.', 'One, two, three, four.', 'Shall I do it?'];

const css = `
.padlock { display: grid; justify-items: center; }
.padlock-body { position: relative; z-index: 1; padding: clamp(20px, 5vw, 34px) clamp(20px, 5vw, 38px); border-radius: 30px; background: var(--straw); }
.padlock-shackle { position: relative; width: 62%; height: 140px; margin-bottom: -22px; }
.padlock-shackle svg { position: absolute; bottom: 0; width: 100%; height: 100%; overflow: visible; }
.padlock-shackle path { transition: transform 380ms cubic-bezier(0.3, 1.5, 0.5, 1); transform-origin: 170px 130px; }
.padlock[data-open] .padlock-shackle path { transform: translateY(-46px) rotate(-16deg); }
.padlock p { max-width: 24ch; margin: 26px 0 0; min-height: 2.6em; font-size: 20px; line-height: 1.3; text-align: center; text-wrap: balance; }
.padlock button { padding: 0; border: 0; background: none; color: inherit; font: inherit; font-weight: 640; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.padlock button:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .padlock-shackle path { transition: none; } }
`;

export function Demo(props: object) {
  const [tries, setTries] = useState(0);
  const [open, setOpen] = useState(false);
  return (
    <div className="padlock" data-open={open || undefined}>
      <style>{css}</style>
      <div className="padlock-shackle" aria-hidden="true">
        <svg viewBox="0 0 200 140" preserveAspectRatio="none">
          <path d="M30 140V90a70 74 0 0 1 140 0v50" fill="none" stroke="var(--slate)" strokeWidth="26" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="padlock-body">
        <OneTimeCode
          label="Code of the lock, four digits"
          {...props}
          onFull={(code) => {
            const right = code === '1234';
            setOpen(right);
            if (!right) setTries((before) => Math.min(hints.length - 1, before + 1));
            return right;
          }}
        />
      </div>
      <p role="status">{open ? 'Open. He uses the same one for everything.' : hints[tries]}</p>
    </div>
  );
}
