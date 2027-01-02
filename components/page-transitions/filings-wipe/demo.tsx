import { useState } from 'react';
import { FilingsWipe } from './react.tsx';

const seasons: { name: string; other: string; months: string; sailings: [string, string][] }[] = [
  { name: 'Summer', other: 'See winter', months: 'May to September', sailings: [['Skerrow', 'every 20 min'], ['Ormsay', '07:10, 12:10, 18:40'], ['Tern Rock', '09:00, back by 16:00']] },
  { name: 'Winter', other: 'See summer', months: 'October to April', sailings: [['Skerrow', '08:00 and 15:30'], ['Ormsay', 'Tuesdays, if calm'], ['Tern Rock', 'ask the harbour master']] },
];

const css = `
.ferry-frame { width: 100%; height: 100vh; }
.ferry { box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; height: 100%; padding: clamp(22px, 5vw, 56px); background: var(--card); color: var(--foreground); }
.ferry[data-dark] { background: var(--foreground); color: var(--card); }
.ferry h2 { margin: 0; font-size: clamp(56px, 15vw, 168px); font-weight: 640; font-stretch: 80%; letter-spacing: -0.05em; line-height: 0.82; }
.ferry p { margin: 14px 0 0; font-size: 18px; }
.ferry-foot { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 20px; }
.ferry dl { display: grid; grid-template-columns: auto auto; gap: 4px 24px; margin: 0; font-size: 17px; }
.ferry dt { font-weight: 600; }
.ferry dd { margin: 0; }
.ferry button { height: 48px; padding: 0 24px; border: 0; border-radius: 99px; background: var(--foreground); color: var(--card); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
.ferry[data-dark] button { background: var(--card); color: var(--foreground); }
.ferry button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.ferry button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.ferry button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .ferry button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ferry button {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const [at, setAt] = useState(0);
  return (
    <div className="ferry-frame">
      <style>{css}</style>
      <FilingsWipe
        {...props}
        at={at}
        pages={seasons.map((season, index) => (
          <section key={season.name} className="ferry" data-dark={index === 1 || undefined} aria-label={`${season.name} sailings`}>
            <div>
              <h2>{season.name}</h2>
              <p>Sailings from Harlow Point, {season.months}</p>
            </div>
            <div className="ferry-foot">
              <dl>
                {season.sailings.map(([place, times]) => (
                  <div key={place} style={{ display: 'contents' }}>
                    <dt>{place}</dt>
                    <dd>{times}</dd>
                  </div>
                ))}
              </dl>
              <button type="button" onClick={() => setAt(1 - index)}>{season.other}</button>
            </div>
          </section>
        ))}
      />
    </div>
  );
}
