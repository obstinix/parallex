import { LeaningTicker } from './react.tsx';

const box = 'fill="var(--card, #eef0f2)"';
const luggage: [number, string, string][] = [
  [170, '0 0 170 116', `<path d="M4 20h162q4 0 4 4v88q0 4-4 4H4q-4 0-4-4V24q0-4 4-4Z" fill="var(--bronze, #9a4f2b)"/><path d="M62 20V8q0-6 6-6h34q6 0 6 6v12h-8V10H70v10ZM0 50h170v8H0Z" fill="var(--foreground, #14171c)"/><path d="M34 44h14v20H34ZM122 44h14v20h-14Z" ${box}/>`],
  [84, '0 0 84 190', '<path d="M42 0q20 0 20 22v34q20 12 20 54t-14 80H16Q2 152 2 110t20-54V22Q22 0 42 0Z" fill="var(--foreground, #14171c)"/><path d="M78 92h8v34h-8Z" fill="var(--slate, #4c545e)"/>'],
  [128, '0 0 128 78', `<ellipse cx="64" cy="14" rx="64" ry="14" fill="var(--plum, #6a2c63)"/><path d="M4 18v46q0 14 60 14t60-14V18q-20 12-60 12T4 18Z" fill="var(--plum, #6a2c63)"/><path d="M4 40q20 12 60 12t60-12v9q-20 12-60 12T4 49Z" ${box}/>`],
  [104, '0 0 104 150', `<path d="M8 26h88q8 0 8 8v106q0 10-10 10H10q-10 0-10-10V34q0-8 8-8Z" fill="var(--peacock, #1d4e9e)"/><path d="M32 26V8q0-8 8-8h24q8 0 8 8v18h-8V9H40v17ZM0 62h104v7H0Z" fill="var(--foreground, #14171c)"/><path d="M62 84h30v20H62Z" ${box}/>`],
  [196, '0 0 196 74', '<path d="M30 12h136q30 0 30 31t-30 31H30Q0 74 0 43t30-31Z" fill="var(--slate, #4c545e)"/><path d="M48 12h10v62H48ZM138 12h10v62h-10ZM60 14Q98-18 136 14h-10Q98-4 70 14Z" fill="var(--foreground, #14171c)"/>'],
  [96, '0 0 96 96', `<path d="M0 14h96v82H0Z" fill="var(--straw, #c9973a)"/><path d="M42 14h12v82H42ZM0 48h96v10H0Z" fill="var(--foreground, #14171c)"/><path d="M48 14Q30-10 24 6q0 10 24 8 24 2 24-8Q66-10 48 14Z" fill="var(--foreground, #14171c)"/>`],
  [62, '0 0 62 178', '<path d="M28 20h6v158h-6Z" fill="var(--foreground, #14171c)"/><path d="M31 30q20 30 16 110l-16 24-16-24Q11 60 31 30Z" fill="var(--peacock, #1d4e9e)"/><path d="M28 20V12q0-12 12-12t12 12v6h-6v-6q0-6-6-6t-6 6v8Z" fill="var(--foreground, #14171c)"/>'],
];

const items = luggage.map(([width, box, drawing]) => ({
  width,
  picture: <svg viewBox={box} aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawing }} />,
}));

const css = `
.hall { width: 100%; height: 100vh; overflow-y: auto; scrollbar-width: none; }
.hall:focus-visible { outline: 2px solid var(--ring); outline-offset: -4px; }
.hall-long { height: 520vh; }
.hall-stage { position: sticky; top: 0; display: flex; flex-direction: column; justify-content: space-between; height: 100vh; overflow: hidden; }
.hall-stage h2 { margin: 0; padding: clamp(18px, 5vh, 44px) 5vw 0; font-size: clamp(34px, 8vw, 92px); font-weight: 620; font-stretch: 82%; letter-spacing: -0.045em; line-height: 0.92; }
.hall-stage .belt { margin-bottom: clamp(20px, 9vh, 70px); }
`;

export const Demo = (props: object) => (
  <div className="hall" tabIndex={0} role="region" aria-label="Luggage hall. Scroll to run the belt">
    <style>{css}</style>
    <div className="hall-long">
      <div className="hall-stage">
        <h2>
          One of these
          <br />
          is not yours
        </h2>
        <LeaningTicker label="Seven pieces of luggage on a belt" {...props} items={items} />
      </div>
    </div>
  </div>
);
