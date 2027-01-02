import { Stack } from './react.tsx';

const lists: { look: string; lines: string[] }[] = [
  { look: 'plain', lines: ['eggs', 'string', 'a card that says sorry', 'eggs (Tomas)'] },
  { look: 'receipt', lines: ['LAMP OIL', 'LAMP', 'PLASTERS', 'BETTER LAMP', 'THANK YOU'] },
  { look: 'ruled', lines: ['6 lemons', 'NOT limes', '6 lemons'] },
  { look: 'wide', lines: ['something for Ines', 'nothing with a lid'] },
  { look: 'dark', lines: ['paint', 'brush', 'find out who', 'painted it', 'last time'] },
  { look: 'torn', lines: ['bread', 'butter', 'the other bread'] },
  { look: 'plain', lines: ['milk', 'milk', 'ask what happened', 'to the milk'] },
];

const css = `
.slip { box-sizing: border-box; display: grid; align-content: start; width: min(264px, 62vw); min-height: 320px; padding: 34px 30px; background: var(--card); box-shadow: 0 0 0 1px var(--border); font-size: 26px; font-weight: 560; font-stretch: 88%; letter-spacing: -0.025em; line-height: 1.38; }
.slip[data-look='receipt'] { width: min(204px, 50vw); min-height: 380px; padding: 40px 22px; font: 600 20px / 1.7 'Courier New', ui-monospace, monospace; letter-spacing: 0; }
.slip[data-look='ruled'] { min-height: 290px; padding: 22px 26px 22px 44px; background: linear-gradient(90deg, transparent 32px, var(--bronze) 32px 33.5px, transparent 0), repeating-linear-gradient(var(--card) 0 35px, var(--border) 35px 36px); line-height: 36px; }
.slip[data-look='wide'] { width: min(340px, 76vw); min-height: 190px; font-size: 30px; line-height: 1.25; }
.slip[data-look='dark'] { background: var(--foreground); color: var(--card); box-shadow: none; }
.slip[data-look='torn'] { padding-bottom: 60px; box-shadow: none; clip-path: polygon(0 0, 100% 0, 100% 88%, 91% 93%, 80% 89%, 69% 95%, 55% 90%, 41% 96%, 30% 91%, 17% 97%, 8% 92%, 0 95%); background: var(--straw); color: #14171c; }
`;

export const Demo = (props: object) => (
  <>
    <style>{css}</style>
    <Stack
      label="Shopping lists found in the shop. Arrow keys go through them"
      {...props}
      sheets={lists.map(({ look, lines }) => (
        <div className="slip" data-look={look}>
          {lines.map((line, index) => (
            <span key={index}>{line}</span>
          ))}
        </div>
      ))}
    />
  </>
);
