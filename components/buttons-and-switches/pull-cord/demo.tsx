import { useState } from 'react';
import { PullCord } from './react.tsx';

const css = `
.bedroom { --bounce: #ecdcae; position: relative; display: grid; justify-items: center; box-sizing: border-box; width: min(400px, 92vw); padding: 10px 0 22px; overflow: hidden; border-radius: 24px; background: #ecdcae; color: #14171c; font-size: 20px; }
.bedroom[data-dark] { --bounce: #11141a; background: #11141a; color: #e6e9ec; }
.bedroom svg { position: absolute; bottom: 76px; left: 26px; width: 92px; opacity: 0; }
.bedroom[data-dark] svg { opacity: 1; }
.bedroom p { min-height: 1.5em; margin: 0; font-weight: 600; }
.bedroom .blink { animation: bedroom-blink 5s infinite; transform-origin: 50% 20px; }
@keyframes bedroom-blink { 0%, 94%, 100% { scale: 1 1; } 97% { scale: 1 .06; } }
@media (prefers-reduced-motion: reduce) { .bedroom .blink { animation: none; } }
`;

export function Demo(props: object) {
  const [on, setOn] = useState(true);
  return (
    <div className="bedroom" data-dark={!on || undefined}>
      <style>{css}</style>
      <svg viewBox="0 0 92 40" aria-hidden="true">
        <g className="blink">
          <circle cx="20" cy="20" r="17" fill="#e3ae3f" />
          <circle cx="70" cy="20" r="17" fill="#e3ae3f" />
          <ellipse cx="23" cy="20" rx="4.5" ry="13" fill="#11141a" />
          <ellipse cx="73" cy="20" rx="4.5" ry="13" fill="#11141a" />
        </g>
      </svg>
      <PullCord label="Light" {...props} onChange={setOn} />
      <p role="status">{on ? 'There is nobody here.' : 'Are you sure?'}</p>
    </div>
  );
}
