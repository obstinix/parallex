import { Scramble } from './react.tsx';

const pairs = [['listen', 'silent'], ['night', 'thing'], ['earth', 'heart'], ['the eyes', 'they see'], ['north', 'thorn']];

const css = `
.same { display: grid; justify-items: start; margin: 0; padding: 0; list-style: none; font-size: clamp(40px, min(12vh, 15vw), 104px); font-weight: 600; font-stretch: 84%; letter-spacing: -0.03em; line-height: 1.02; }
`;

export const Demo = (props: object) => (
  <ul className="same">
    <style>{css}</style>
    {pairs.map((words) => (
      <li key={words[0]}>
        <Scramble {...props} words={words} />
      </li>
    ))}
  </ul>
);
