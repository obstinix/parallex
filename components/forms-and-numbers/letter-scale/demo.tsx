import { useState } from 'react';
import { LetterScale } from './react.tsx';

const css = `
.post { display: grid; justify-items: center; width: min(420px, 92vw); font-size: 20px; }
.post p { min-height: 1.5em; margin: 0; font-weight: 560; text-align: center; }
.post b { font-size: 46px; font-weight: 660; font-stretch: 84%; font-variant-numeric: tabular-nums; letter-spacing: -.03em; line-height: 1.1; }
`;

const verdict = (grams: number) => {
  const lines: [number, string][] = [[1, 'Nobody on it.'], [15, 'A letter to nobody.'], [21, 'A short letter.'], [22, 'That is a soul. Put it back.'], [40, 'A long letter.'], [60, 'An apology.'], [85, 'An apology with cake.'], [Infinity, 'Mostly cake.']];
  return lines.find(([most]) => grams < most)![1];
};

export function Demo(props: object) {
  const [grams, setGrams] = useState(20);
  return (
    <div className="post">
      <style>{css}</style>
      <LetterScale label="Weight of the letter" {...props} start={20} onChange={setGrams} />
      <b aria-hidden="true">{grams} g</b>
      <p role="status">{verdict(grams)}</p>
    </div>
  );
}
