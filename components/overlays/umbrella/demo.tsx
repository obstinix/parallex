import { useState } from 'react';
import { Umbrella } from './react.tsx';

const css = `
.weather-day { display: grid; justify-items: center; width: min(460px, 94vw); font-size: 20px; }
.weather-day p { min-height: 1.5em; margin: -6px 0 0; font-weight: 600; text-align: center; }
`;

const outings: Record<string, string> = {
  Out: 'It is raining out.',
  School: 'You left it on the bus.',
  Work: 'That is not your umbrella.',
  Sea: 'Bring a bigger one.',
  Gran: 'It was hers.',
  Moon: 'It never rains there.',
  Bed: 'Fold it first.',
  Nowhere: 'The best choice.',
};

export function Demo(props: object) {
  const [said, setSaid] = useState('Where to?');
  return (
    <div className="weather-day">
      <style>{css}</style>
      <Umbrella label="Where to?" items={Object.keys(outings)} {...props} onPick={(item) => setSaid(outings[item]!)} />
      <p role="status">{said}</p>
    </div>
  );
}
