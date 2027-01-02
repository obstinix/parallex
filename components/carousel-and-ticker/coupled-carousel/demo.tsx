import { CoupledCarousel } from './react.tsx';

const alphabet: [string, string, string][] = [
  ['A', 'Alfa', '.-'],
  ['F', 'Foxtrot', '..-.'],
  ['K', 'Kilo', '-.-'],
  ['M', 'Mike', '--'],
  ['Q', 'Quebec', '--.-'],
  ['S', 'Sierra', '...'],
  ['X', 'X-ray', '-..-'],
];

const css = `
.radio-letter, .radio-word { display: grid; place-items: center; height: 100%; }
.radio-letter { background: var(--foreground); color: var(--card); font-size: min(44vw, 78vh); font-weight: 720; font-stretch: 88%; line-height: 0.8; letter-spacing: -0.04em; }
.radio-word { align-content: center; gap: min(5vh, 34px); background: var(--card); color: var(--foreground); font-size: clamp(30px, 6.4vw, 76px); font-weight: 600; font-stretch: 90%; letter-spacing: -0.035em; line-height: 1; }
.radio-code { display: flex; gap: 10px; }
.radio-code i { width: 14px; height: 14px; border-radius: 9px; background: currentColor; }
.radio-code i[data-dash] { width: 46px; }
`;

const pairs = alphabet.map(([letter, word, code]) => ({
  name: `${letter}, ${word}`,
  left: <div className="radio-letter">{letter}</div>,
  right: (
    <div className="radio-word">
      {word}
      <span className="radio-code">
        {[...code].map((mark, index) => (
          <i key={index} data-dash={mark === '-' || undefined} />
        ))}
      </span>
    </div>
  ),
}));

export const Demo = (props: object) => (
  <>
    <style>{css}</style>
    <CoupledCarousel label="Radio alphabet" height="100vh" {...props} pairs={pairs} />
  </>
);
