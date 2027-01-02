import { WordsOnAPath } from './react.tsx';

const css = `
.barrier { width: 100%; height: 100vh; font-size: clamp(25px, 6.1vw, 76px); font-weight: 620; font-stretch: 84%; }
`;

export const Demo = (props: object) => (
  <div className="barrier">
    <style>{css}</style>
    <WordsOnAPath {...props} text="No boats beyond this rope" />
  </div>
);
