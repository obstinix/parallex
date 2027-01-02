import { useState } from 'react';
import { PixelRows } from './react.tsx';

const jumpers = [
  { title: 'Left sleeve', says: 'October. 46 rows, measured twice.', next: 'Knit the other one', rows: 46, wool: ['#1d4e9e', '#eef0f2', '#c9973a'] },
  { title: 'Right sleeve', says: 'March. 64 rows, from memory.', next: 'Unravel it', rows: 64, wool: ['#1d4e9e', '#eef0f2', '#c9973a'] },
];

function sleeve({ rows, wool }: (typeof jumpers)[number]) {
  const runs = ['', '', ''];
  for (let row = 0; row < rows; row++) {
    const cuff = row >= rows - 7;
    const wide = Math.round(30 - 13 * Math.min(1, row / (rows - 7)));
    for (let column = 0; column < wide; column++) {
      const from = column - (wide - 1) / 2;
      const away = Math.abs(Math.round(from * 2)) / 2;
      const band = row % 16;
      const middle = Math.abs(((away + 4) % 8) - 4);
      let shade = 0;
      if (cuff) shade = column % 2 ? 2 : 0;
      else if (band < 9 && Math.abs(middle + Math.abs(band - 4) - 4) < 0.8) shade = 1;
      else if (band < 9 && middle + Math.abs(band - 4) < 1.6) shade = 2;
      else if (band === 11 || band === 13) shade = Math.round(away * 2) % 4 < 2 ? 1 : 0;
      else if (band === 12) shade = 2;
      const [x, y] = [from * 13, row * 10.5];
      runs[shade] += `M${x.toFixed(1)} ${(y + 5).toFixed(1)}l-6-5v6l6 6 6-6v-6Z`;
    }
  }
  const tall = rows * 10.5;
  return `<path d="M-204-6h408L117 ${tall - 72}v76h-234v-76Z" fill="#14305f"/>${runs.map((run, index) => `<path d="${run}" fill="${wool[index]}"/>`).join('')}`;
}

const css = `
.wool { width: 100%; height: 100vh; }
.sleeve-page { position: relative; box-sizing: border-box; height: 100%; padding: clamp(22px, 5vw, 60px); overflow: hidden; background: var(--card); color: var(--foreground); }
.sleeve-page[data-other] { background: #9a4f2b; color: #eef0f2; }
.sleeve-page > svg { position: absolute; top: 0; right: 4%; height: 100%; max-width: 62%; overflow: visible; }
.sleeve-page h2 { position: relative; max-width: 4ch; margin: 0; font-size: clamp(56px, 13vw, 150px); font-weight: 640; font-stretch: 78%; letter-spacing: -0.055em; line-height: 0.82; }
.sleeve-page p { position: relative; max-width: 17ch; margin: 18px 0 0; font-size: 18px; line-height: 1.3; }
.sleeve-page button { position: absolute; bottom: clamp(22px, 5vw, 60px); height: 48px; padding: 0 24px; border: 0; border-radius: 99px; background: var(--foreground); color: var(--card); font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
.sleeve-page[data-other] button { background: #eef0f2; color: #14171c; }
.sleeve-page button:focus-visible { outline: 3px solid currentColor; outline-offset: -7px; }
@media (max-width: 600px) { .sleeve-page > svg { right: -22%; } }
.sleeve-page button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.sleeve-page button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .sleeve-page button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .sleeve-page button {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const [at, setAt] = useState(0);
  return (
    <div className="wool">
      <style>{css}</style>
      <PixelRows
        {...props}
        at={at}
        pages={jumpers.map((each, index) => (
          <section key={each.title} className="sleeve-page" data-other={index === 1 || undefined} aria-label={each.title}>
            <svg viewBox="-210 -20 420 640" preserveAspectRatio="xMidYMin meet" aria-hidden="true" dangerouslySetInnerHTML={{ __html: sleeve(each) }} />
            <h2>{each.title}</h2>
            <p>{each.says}</p>
            <button type="button" onClick={() => setAt(1 - index)}>{each.next}</button>
          </section>
        ))}
      />
    </div>
  );
}
