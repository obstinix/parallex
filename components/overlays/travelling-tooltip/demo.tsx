import { useState } from 'react';
import { TravellingTooltip } from './react.tsx';

const controls: [string, string, string][] = [
  ['Light', 'The light', '<path d="M12 21h16l-3-10H15ZM13 25h14v5H13Z" fill="currentColor"/><path d="M8 15 2 12M8 20H2M32 15l6-3M32 20h6M20 7V2" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'],
  ['Brighter light', 'A brighter light, for when a ship does not take the hint', '<circle cx="20" cy="20" r="8" fill="currentColor"/><path d="M20 2v5M20 33v5M2 20h5M33 20h5M7 7l4 4M29 29l4 4M33 7l-4 4M11 29l-4 4" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>'],
  ['Foghorn', 'The foghorn. Wake Piet first', '<path d="M4 16h8L30 6v28L12 24H4Z" fill="currentColor"/><path d="M35 14q5 6 0 12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'],
  ['Kettle', 'The kettle', '<path d="M8 32h20l-3-16q-7-5-14 0Z" fill="currentColor"/><path d="M26 22q8 0 9-8M12 15q6-11 12 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'],
  ['Unknown switch', 'We do not know. It has always been on', '<path d="M14 15q0-8 7-8t7 7q0 5-7 8v4" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="21" cy="33" r="2.8" fill="currentColor"/>'],
];

const css = `
.lantern { padding-top: 90px; }
.lantern-row { display: flex; gap: clamp(7px, 2vw, 14px); padding: clamp(12px, 3vw, 20px); border-radius: 30px; background: var(--card); }
.lantern-row button { display: grid; place-items: center; width: clamp(50px, 14.5vw, 92px); aspect-ratio: 1; padding: 0; border: 0; border-radius: 20px; background: var(--background); color: var(--foreground); cursor: pointer; }
.lantern-row button[aria-pressed='true'] { background: var(--straw); color: #14171c; }
.lantern-row button:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.lantern-row svg { width: 52%; overflow: visible; }
`;

export function Demo(props: object) {
  const [on, setOn] = useState(['Light', 'Unknown switch']);
  return (
    <div className="lantern">
      <style>{css}</style>
      <TravellingTooltip {...props}>
        <div className="lantern-row" role="toolbar" aria-label="Lighthouse">
          {controls.map(([name, tip, icon]) => (
            <button key={name} type="button" aria-label={name} aria-description={tip} aria-pressed={on.includes(name)} data-tip={tip} onClick={() => setOn(on.includes(name) ? on.filter((each) => each !== name) : [...on, name])}>
              <svg viewBox="0 0 40 40" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon }} />
            </button>
          ))}
        </div>
      </TravellingTooltip>
    </div>
  );
}
