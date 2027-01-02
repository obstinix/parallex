import type { CSSProperties } from 'react';
import { HorizontalPassage } from './react.tsx';

const plateAt = (x: number, y: number, food: string) => `<g transform="translate(${x} ${y})"><circle r="66" fill="var(--card, #eef0f2)"/><circle r="47" fill="none" stroke="var(--background, #dde1e5)" stroke-width="3"/>${food}</g>`;
const ringOf = (count: number, far: number, paint: (x: number, y: number, index: number) => string) =>
  Array.from({ length: count }, (_, index) => paint(Math.cos((index / count) * 2 * Math.PI) * far, Math.sin((index / count) * 2 * Math.PI) * far, index)).join('');
const fork = '<path d="M-9-44v24q0 9 9 9t9-9v-24M0-44v86" fill="none" stroke="var(--slate, #4c545e)" stroke-width="5" stroke-linecap="round"/>';
const bones = '<path d="M-36 0h62M-22-13v26M-10-17v34M2-15v30M14-10v20" fill="none" stroke="var(--slate, #4c545e)" stroke-width="4" stroke-linecap="round"/><path d="M26-11q17 2 20 11-3 9-20 11ZM-36 0l-12-12v24Z" fill="var(--slate, #4c545e)"/>';
const soup = '<circle r="43" fill="var(--bronze, #9a4f2b)"/><path d="M-24-8q10-9 20 0t20 0M-14 14q8-7 16 0t16 0" fill="none" stroke="var(--card, #eef0f2)" stroke-width="3" stroke-linecap="round" opacity=".7"/>';
const fish = '<path d="M-44-15 -28 0-44 15ZM-32 0q14-25 42-22 24 4 36 22-12 18-36 22Q-18 25-32 0Z" fill="var(--peacock, #1d4e9e)"/><circle cx="28" cy="-5" r="3.5" fill="var(--card, #eef0f2)"/>';
const corn = `${ringOf(14, 34, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="var(--straw, #c9973a)"/>`)}<circle cx="-11" cy="-8" r="5.5" fill="var(--straw, #c9973a)"/><circle cx="11" cy="-8" r="5.5" fill="var(--straw, #c9973a)"/>${[-14, -5, 5, 14].map((x) => `<circle cx="${x}" cy="${14 - Math.abs(x) * 0.35}" r="4.5" fill="var(--bronze, #9a4f2b)"/>`).join('')}`;
const pie = '<path d="M0 0V-42A42 42 0 1 1-36-21Z" fill="var(--straw, #c9973a)"/><path d="M0 0-36-21A42 42 0 0 1 0-42Z" transform="translate(-9 -14)" fill="var(--plum, #6a2c63)"/>';

const guests: [number, number, string, string, string][] = [
  [980, 0, 'Ines', 'cooked, so she is not hungry', fork],
  [1210, 1, 'Tomas', 'had the fish', bones],
  [1440, 0, 'Yuki', 'is still waiting for the fish', ''],
  [1670, 1, 'Milo, 4', 'has made the corn smile', corn],
  [1900, 0, 'Piet', 'has been talking since the soup', soup],
  [2130, 1, 'Noor', 'began with the pudding', pie],
  [2360, 0, 'A coat', 'Nobody knows whose', '<path d="M-30-34h22l8 14 8-14h22l12 26-14 8v40h-56V0l-14-8Z" fill="var(--plum, #6a2c63)"/><path d="M0-18v58" stroke="var(--card, #eef0f2)" stroke-width="3"/>'],
  [2590, 1, 'The cat', 'was not invited', fish],
];

const dinner = `<path d="M836 190h1956q30 0 30 30v220q0 30-30 30H836q-30 0-30-30V220q0-30 30-30Z" fill="var(--foreground, #14171c)"/>${guests
  .map(([x, side, name, says, food]) => {
    const y = side ? 392 : 268;
    return `<rect x="${x - 54}" y="${side ? 480 : 142}" width="108" height="38" rx="11" fill="var(--slate, #4c545e)"/>${plateAt(x, y, food)}<path d="M${x + 84} ${y - 44}v88" stroke="var(--card, #eef0f2)" stroke-width="5" stroke-linecap="round"/><text x="${x}" y="${side ? 566 : 62}" text-anchor="middle" font-size="30" font-weight="650">${name}</text><text x="${x}" y="${side ? 596 : 92}" text-anchor="middle" font-size="20" fill="var(--slate, #4c545e)">${says}</text>`;
  })
  .join('')}`;

const bottles: [number, number, string][] = [
  [1095, 318, 'wine'],
  [1325, 346, 'candle'],
  [1555, 322, 'salt'],
  [1785, 340, 'wine'],
  [2015, 318, 'candle'],
  [2245, 344, 'wine'],
  [2475, 322, 'candle'],
  [2700, 330, 'wine'],
];

const css = `
.meal { width: 100%; height: 100vh; overflow-y: auto; container-type: size; color: var(--foreground); scrollbar-width: none; }
.meal:focus-visible { outline: 2px solid var(--ring); outline-offset: -4px; }
.meal-table { position: relative; flex: none; width: calc(100cqh * 3000 / 660); height: 100cqh; }
.meal-table > svg { display: block; width: 100%; height: 100%; font-family: inherit; }
.meal-table h2 { position: absolute; top: 50%; left: max(20px, 7cqh); margin: 0; font-size: 21cqh; font-weight: 640; font-stretch: 80%; letter-spacing: -0.05em; line-height: 0.84; translate: 0 -52%; }
.meal-end { position: relative; display: grid; flex: none; align-content: center; width: min(74cqh, 88cqw); padding-right: 24px; }
.meal-end p { margin: 0; font-size: 8cqh; font-weight: 620; font-stretch: 84%; letter-spacing: -0.04em; line-height: 0.98; }
.stand { position: absolute; top: var(--y); left: var(--x); width: var(--wide); aspect-ratio: 1; translate: -50% -50%; }
.stand i { position: absolute; inset: calc(50% - var(--wide) * var(--r) / 2); border-radius: 50%; background: var(--paint); transform: translateX(calc(var(--across, 0) * var(--high) * 11cqh)); }
.stand[data-kind='candle'] i:last-child { border-radius: 50% 50% 50% 6%; rotate: 135deg; transform: translateX(calc(var(--across, 0) * var(--high) * 11cqh)); }
`;

const layers: Record<string, [number, number, string][]> = {
  wine: [
    ...Array.from({ length: 9 }, (_, i): [number, number, string] => [1, i / 16, 'var(--bronze)']),
    ...Array.from({ length: 4 }, (_, i): [number, number, string] => [0.86 - i * 0.17, 0.52 + i * 0.05, 'var(--bronze)']),
    ...Array.from({ length: 5 }, (_, i): [number, number, string] => [0.36, 0.72 + i * 0.07, i > 1 ? 'var(--straw)' : 'var(--bronze)']),
  ],
  candle: [
    [1.1, 0, 'var(--slate)'],
    [1, 0.03, 'var(--slate)'],
    ...Array.from({ length: 11 }, (_, i): [number, number, string] => [0.5, 0.06 + i * 0.055, i === 10 ? 'var(--background)' : 'var(--card)']),
    [0.26, 0.68, 'var(--straw)'],
  ],
  salt: [
    ...Array.from({ length: 5 }, (_, i): [number, number, string] => [0.62, i * 0.05, 'var(--card)']),
    [0.5, 0.26, 'var(--slate)'],
    [0.42, 0.3, 'var(--slate)'],
  ],
};

export const Demo = (props: object) => (
  <div className="meal" tabIndex={0} role="region" aria-label="A walk along a dinner table">
    <style>{css}</style>
    <HorizontalPassage {...props}>
      <div className="meal-table">
        <h2>
          Dinner
          <br />
          for eight
        </h2>
        <svg viewBox="0 0 3000 660" fill="currentColor" role="img" aria-label="A long table from above, with eight places" dangerouslySetInnerHTML={{ __html: dinner }} />
        {bottles.map(([x, y, kind], index) => (
          <div key={index} className="stand" data-across="" data-kind={kind} aria-hidden="true" style={{ '--x': `${x / 30}%`, '--y': `${y / 6.6}%`, '--wide': '7.4cqh' } as CSSProperties}>
            {layers[kind]!.map(([r, high, paint], layer) => (
              <i key={layer} style={{ '--r': r, '--high': high, '--paint': paint } as CSSProperties} />
            ))}
          </div>
        ))}
      </div>
      <div className="meal-end">
        <p>You are the last one here. You wash up.</p>
      </div>
    </HorizontalPassage>
  </div>
);
