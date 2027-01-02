import { Magnifier } from './react.tsx';

const terms = [
  'The company carries you, your coat and one opinion about the weather.',
  'A bicycle counts as a passenger if it has a bell.',
  'The captain decides what is a dog.',
  'Gulls are not crew. Please do not give them instructions.',
  'If you are early, you may help with the rope.',
  'If you are late, wave. It changes nothing, but we like it.',
  'The tea is included. So is the silence after it.',
  'You have now read more of this than anyone since 1988.',
];

const css = `
.fare { box-sizing: border-box; display: grid; grid-template-columns: 1fr auto; gap: 4px 24px; width: min(560px, 90vw); padding: 30px 32px 26px; background: var(--card); border-radius: 6px; }
.fare b { font-size: clamp(30px, 6.4vw, 54px); font-weight: 620; font-stretch: 84%; letter-spacing: -0.04em; line-height: 0.95; }
.fare time { font-size: clamp(30px, 6.4vw, 54px); font-weight: 300; font-stretch: 84%; letter-spacing: -0.03em; line-height: 0.95; }
.fare small { grid-column: 1 / -1; font-size: 15px; }
.fare ol { grid-column: 1 / -1; columns: 2; column-gap: 20px; margin: 18px 0 0; padding: 14px 0 0 12px; border-top: 1px dashed var(--slate); font-size: 6.4px; line-height: 1.5; letter-spacing: 0.01em; }
.fare li { break-inside: avoid; padding-bottom: 2px; }
`;

export const Demo = (props: object) => (
  <Magnifier label="Magnifying glass" {...props}>
    <style>{css}</style>
    <div className="fare">
      <b>Skerrow, single</b>
      <time>10:20</time>
      <small>One foot passenger. Keep this until you are dry.</small>
      <ol>
        {terms.map((term) => (
          <li key={term}>{term}</li>
        ))}
      </ol>
    </div>
  </Magnifier>
);
