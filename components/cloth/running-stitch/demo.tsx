import { useEffect, useRef, useState } from 'react';
import { RunningStitch } from './react.tsx';

const css = `
.bear { position: relative; width: min(520px, 92vw); }
.bear svg { display: block; width: 100%; height: auto; }
.bear-belly { position: absolute; left: 21.5%; top: 58%; width: 57%; mask: linear-gradient(transparent, #000 30% 72%, transparent), linear-gradient(to right, transparent, #000 9% 91%, transparent); mask-composite: intersect; }
.bear-belly .seam { height: auto; aspect-ratio: 1.74; }
.bear-inside { position: absolute; inset: 15% 2%; }
.bear-inside svg { width: 100%; height: 100%; }
.bear-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 18px; min-height: 52px; margin-top: 10px; font-size: 18px; }
.bear-foot button { min-height: 46px; padding: 0 22px; border: 0; border-radius: 99px; background: var(--foreground); color: var(--card); font: inherit; font-weight: 600; cursor: pointer; }
.bear-foot button:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.bear-foot button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.bear-foot button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .bear-foot button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .bear-foot button {
    transition: none;
  }
}
`;

const bear = `<svg viewBox="0 0 520 470" role="img" aria-label="Bruno, a felt bear, lying on his back with his arms out">
  <filter id="felt" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".34 .2" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .09  0 0 0 0 .02  1.5 0 0 0 -.62" result="dark"/><feTurbulence type="fractalNoise" baseFrequency=".22 .36" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .8  1.5 0 0 0 -.62" result="pale"/><feMerge result="hair"><feMergeNode in="dark"/><feMergeNode in="pale"/></feMerge><feComposite in="hair" in2="SourceAlpha" operator="in" result="cut"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="cut"/></feMerge></filter>
  <g filter="url(#felt)">
  <g fill="#a9713f"><circle cx="152" cy="66" r="46"/><circle cx="368" cy="66" r="46"/><ellipse cx="62" cy="292" rx="58" ry="40" transform="rotate(-24 62 292)"/><ellipse cx="458" cy="292" rx="58" ry="40" transform="rotate(24 458 292)"/><ellipse cx="146" cy="440" rx="60" ry="34"/><ellipse cx="374" cy="440" rx="60" ry="34"/></g>
  <g fill="#c48d58"><circle cx="152" cy="68" r="27"/><circle cx="368" cy="68" r="27"/><path d="M104 330c0-94 62-136 156-136s156 42 156 136c0 84-46 126-156 126S104 414 104 330Z"/><ellipse cx="260" cy="134" rx="132" ry="112"/></g>
  <ellipse cx="260" cy="168" rx="58" ry="44" fill="#e3c39a"/>
  </g>
  <path fill="#14171c" d="M238 146q22-14 44 0q2 18-22 26-24-8-22-26Z"/>
  <path d="M260 172v14q-16 18-34 6M260 186q16 18 34 6" fill="none" stroke="#14171c" stroke-width="5" stroke-linecap="round"/>
  <g class="bear-eyes" fill="#14171c"><circle cx="206" cy="118" r="11"/><path d="m300 106 24 24m0-24-24 24" stroke="#14171c" stroke-width="6" stroke-linecap="round"/></g>
  <circle cx="202" cy="114" r="3.6" fill="#eef0f2"/>
</svg>`;

const inside = `<svg viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true"><path fill="#eef0f2" d="M4 58c0-30 26-26 34-38 12-16 36-10 46-6 14-16 42-14 52-2 14-12 40-12 52 2 14-8 40-6 48 10 16-4 54 4 58 30 2 26-30 30-44 42-14 12-38 8-48 4-14 12-42 12-54 2-16 10-42 8-52-4-16 6-40 2-48-8C26 88 4 84 4 58Z"/><g fill="none" stroke="#c9d0d6" stroke-width="3" stroke-linecap="round"><path d="M46 44q12-12 26 0M112 36q14-10 24 4M214 40q14-10 24 2M70 78q12 8 24-2M232 76q12 6 20-4"/></g><g fill="none" stroke="#c9973a" stroke-width="8"><circle cx="150" cy="58" r="13"/><path d="M163 58h48M198 58v14M209 58v12"/></g></svg>`;

const words = ['Bruno has swallowed the key.', 'Hold still, Bruno.', 'Good as new. The key is still in there.'];

export function Demo(props: object) {
  const [value, setValue] = useState(0.16);
  const [goal, setGoal] = useState(0.16);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (value === goal) return;
    const pace = [0.05, 0.11, 0.03, 0.14, 0.07][Math.round(value * 100) % 5]!;
    timer.current = setTimeout(() => setValue((now) => (goal > now ? Math.min(goal, now + pace) : Math.max(goal, now - pace * 2))), 210);
    return () => clearTimeout(timer.current);
  }, [value, goal]);

  const at = value >= 1 ? 2 : value !== goal ? 1 : 0;
  return (
    <div>
      <style>{css}</style>
      <div className="bear">
        <div dangerouslySetInnerHTML={{ __html: bear }} />
        <div className="bear-belly">
          <div className="bear-inside" dangerouslySetInnerHTML={{ __html: inside }} />
          <RunningStitch label="Mending Bruno" {...props} value={value} />
        </div>
      </div>
      <div className="bear-foot">
        <span role="status">{words[at]}</span>
        <button type="button" aria-disabled={value !== goal} onClick={() => value === goal && setGoal(value >= 1 ? 0.16 : 1)}>{value >= 1 ? 'Open him again' : 'Mend him'}</button>
      </div>
    </div>
  );
}
