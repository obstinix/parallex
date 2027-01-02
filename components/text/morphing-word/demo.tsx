import { MorphingWord } from './react.tsx';

const css = `
.tides { width: min(860px, 94vw); }
.tides p { display: flex; justify-content: space-between; margin: 0; padding: 14px 6% 0; }
`;

export const Demo = (props: object) => (
  <div className="tides">
    <style>{css}</style>
    <MorphingWord {...props} words={['Ebb', 'Flow']} />
    <p>
      <span>03:12</span>
      <span>09:27</span>
    </p>
  </div>
);
