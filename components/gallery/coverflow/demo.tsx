import { Coverflow } from './react.tsx';

const sleeves: { name: string; by: string; ground: string; ink: string; art: string; sides: string[] }[] = [
  {
    name: 'Low Water',
    by: 'The Harlow Band',
    ground: '#1d4e9e',
    ink: '#dde1e5',
    art: Array.from({ length: 9 }, (_, i) => `<path d="M0 ${104 + i * 11}q25 ${-4 - i * 2.2} 50 0t50 0 50 0 50 0" fill="none" stroke="currentColor" stroke-width="${1 + i * 0.9}"/>`).join('') + '<circle cx="146" cy="52" r="25" fill="currentColor"/>',
    sides: ['Six Hours Down', 'The Smell of Rope', 'Crab on the Stairs', 'Nobody Swims Here'],
  },
  {
    name: 'Goods Lift',
    by: 'Ines Vane',
    ground: '#14171c',
    ink: '#eef0f2',
    art: Array.from({ length: 7 }, (_, i) => `<path d="M${28 + i * 21} ${184 - i * 24}v${-(18 + i * 12)}h13v${18 + i * 12}Z" fill="currentColor"/>`).join(''),
    sides: ['Between Floors', 'Load Limit', 'Mind the Gate', 'Fourth, Ladies’ Hats'],
  },
  {
    name: 'Warm Iron',
    by: 'Trio Marrow',
    ground: '#c9973a',
    ink: '#14171c',
    art: Array.from({ length: 8 }, (_, i) => `<circle cx="100" cy="128" r="${8 + i * 13}" fill="none" stroke="currentColor" stroke-width="${7 - i * 0.7}" stroke-dasharray="${40 + i * 31} 999" transform="rotate(${i * 47} 100 128)"/>`).join(''),
    sides: ['Straw', 'Bronze', 'Plum', 'Too Far'],
  },
  {
    name: 'Two Left Shoes',
    by: 'Orchestra of the Lower Town',
    ground: '#dde1e5',
    ink: '#9a4f2b',
    art: [[58, 118, -14], [112, 138, -9]].map(([x, y, turn]) => `<g transform="translate(${x} ${y}) rotate(${turn})" fill="currentColor"><path d="M-17-44q20-14 30 8 8 26-1 50l-26 2q-12-32-3-60Z"/><path d="M-12 24l25-2q3 18-9 21-14 1-16-19Z"/></g>`).join(''),
    sides: ['Waltz for One', 'The Same Foot Again', 'Borrowed Laces', 'Home by the Wall'],
  },
  {
    name: 'Answering Machine',
    by: 'Yuki & the Exchange',
    ground: '#6a2c63',
    ink: '#eef0f2',
    art: Array.from({ length: 64 }, (_, i) => `<circle cx="${30 + (i % 8) * 20}" cy="${56 + Math.floor(i / 8) * 17}" r="${(1.6 + 5.4 * Math.abs(Math.sin(i * 0.39 + Math.floor(i / 8) * 0.7))).toFixed(1)}" fill="currentColor"/>`).join(''),
    sides: ['You Know Who This Is', 'Eleven Seconds', 'Call Me Back', 'Don’t Call Me Back'],
  },
  {
    name: 'Flat Country',
    by: 'Pike',
    ground: '#9a4f2b',
    ink: '#eef0f2',
    art: '<path d="M0 138h200v62H0Z" fill="currentColor"/><path d="M128 138V74m0 0l-26-15m26 15l20-22m-20 22l-4 30" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M36 138v-9h15v9" fill="currentColor"/>',
    sides: ['One Tree', 'Still One Tree', 'A Man with a Dog', 'The Dog'],
  },
];

const css = `
.sleeve { position: relative; }
.sleeve svg { display: block; width: 100%; height: 100%; }
.sleeve b, .sleeve span { position: absolute; left: 7%; font-stretch: 84%; line-height: 1; }
.sleeve b { top: 6.5%; font-size: calc(var(--size) * 0.105); font-weight: 640; letter-spacing: -0.035em; }
.sleeve span { top: 18.5%; font-size: calc(var(--size) * 0.052); font-weight: 500; }
.sleeve ol { margin: 0; padding: 30% 7% 0 15%; font-size: calc(var(--size) * 0.062); line-height: 1.55; }
`;

export const Demo = (props: object) => (
  <>
    <style>{css}</style>
    <Coverflow
      label="Records, from the left end of the shelf"
      {...props}
      covers={sleeves.map(({ name, by, ground, ink, art, sides }) => ({
        name,
        front: (
          <div className="sleeve" style={{ background: ground, color: ink }}>
            <svg viewBox="0 0 200 200" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />
            <b>{name}</b>
            <span>{by}</span>
          </div>
        ),
        back: (
          <div className="sleeve" style={{ background: ground, color: ink }}>
            <b>{name}</b>
            <ol>
              {sides.map((side) => (
                <li key={side}>{side}</li>
              ))}
            </ol>
          </div>
        ),
      }))}
    />
  </>
);
