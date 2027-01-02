import { useState } from 'react';
import { DissolveAndReform } from './react.tsx';

const css = `
.note-frame { display: grid; justify-items: center; gap: 104px; padding-top: 24px; }
.note { width: min(340px, 84vw); padding: 22px 24px 20px; border-radius: 14px; background: var(--card); }
.note h2 { margin: 0; font-size: 24px; font-weight: 620; letter-spacing: -0.02em; line-height: 1.2; }
.note p { margin: 10px 0 0; line-height: 1.5; }
.note footer { margin-top: 16px; font-size: 15px; color: var(--slate); }
.note-button { height: 48px; padding: 0 24px; border: 0; border-radius: 99px; background: var(--foreground); color: var(--card); font: 600 15px/1 inherit; font-family: inherit; cursor: pointer; }
.note-button:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.note-button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.note-button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .note-button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .note-button {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const [gone, setGone] = useState(false);
  return (
    <div className="note-frame">
      <style>{css}</style>
      <DissolveAndReform {...props} gone={gone}>
        <article className="note">
          <h2>Saturday’s delivery</h2>
          <p>24 sacks of rye, stone-ground. 6 trays of eggs. 1 apology for last week.</p>
          <footer>Marrow & Pike, millers</footer>
        </article>
      </DissolveAndReform>
      <button type="button" className="note-button" onClick={() => setGone(!gone)}>
        {gone ? 'Bring it back' : 'Throw it away'}
      </button>
    </div>
  );
}
