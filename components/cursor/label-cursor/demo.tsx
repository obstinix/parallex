import { LabelCursor } from './react.tsx';

const wall: [string, string, string, string][] = [
  ['Tenon saw', 'Ines has had it since May', '0 0 190 76', 'M2 4H130l8 8Q152-2 172 8q16 10 14 34-4 24-24 26-20 0-24-20l-8-4v14l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7l-4 7-4-7H2ZM152 22q-4 16 4 30 14 2 16-14 0-18-20-16Z'],
  ['Claw hammer', 'The good one', '0 0 92 190', 'M4 40Q8 10 40 10h36v-4h12v36H76v-4H58v148q-10 8-20 0V40Q22 34 4 40Z'],
  ['Wide chisel', 'Not for paint tins', '0 0 40 190', 'M6 4h28v6L30 62q-2 8 2 18l-2 6H10l-2-6q4-10 2-18L6 10ZM12 92h16l6 74-28 20Z'],
  ['Try square', 'True to a hair', '0 0 130 150', 'M4 4h22v146H4ZM30 10h96v20H30Z'],
  ['Spanner, 19 mm', 'Somebody’s. Ask around', '0 0 180 50', 'M4 16Q14-4 40 6L30 20l4 12 14 2Q40 50 18 46-2 38 4 16ZM48 18h86v14H48ZM132 14q22-20 44 4-2 4 0 14-22 22-44 2l20 0 4-10-6-10Z'],
  ['Brace', 'Older than the shed', '0 0 90 190', 'M30 4h30v14H52v26h22q10 0 10 12v52q0 10-10 10H52v26l8 12-10 30-10-30-2-38q0-16 14-16h16V60H42q-8 0-8-10V18h-4Z'],
];

const css = `
.wall { box-sizing: border-box; display: grid; grid-template: "saw saw hammer chisel" auto "square spanner spanner brace" auto / 1fr 1fr 1fr 1fr; place-items: center; gap: clamp(20px, 5vh, 44px) clamp(16px, 4vw, 40px); width: min(760px, 92vw); padding: 10px 0 60px; }
.wall button { padding: 8px; border: 0; border-radius: 12px; background: none; color: var(--foreground); cursor: none; }
.wall button:first-child { grid-area: saw; }
.wall button:nth-child(5) { grid-area: spanner; }
.wall button:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.wall svg { display: block; width: auto; max-width: 100%; height: clamp(90px, 24vh, 168px); fill: currentColor; }
.wall button:first-child svg, .wall button:nth-child(5) svg { height: auto; width: clamp(130px, 30vw, 240px); }
`;

export const Demo = (props: object) => (
  <LabelCursor {...props}>
    <style>{css}</style>
    <div className="wall">
      {wall.map(([name, note, box, shape]) => (
        <button key={name} type="button" aria-label={`${name}. ${note}`} data-label={name} data-note={note}>
          <svg viewBox={box} aria-hidden="true">
            <path d={shape} />
          </svg>
        </button>
      ))}
    </div>
  </LabelCursor>
);
