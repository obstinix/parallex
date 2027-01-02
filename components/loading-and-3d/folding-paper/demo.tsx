import { useState } from 'react';
import { FoldingPaper } from './react.tsx';

const landed = ['Minutes of the meeting, page one of nine', 'Page two', 'Page three. Piet has the floor', 'Page four. Piet still has the floor', 'Page five. Somebody has opened the window'];

const css = `
.minutes { display: grid; grid-template-rows: auto 1fr; width: 100%; height: 100vh; }
.minutes p { margin: 0; padding: 24px 20px 0; font-size: 19px; line-height: 1.3; text-align: center; }
`;

export function Demo(props: object) {
  const [thrown, setThrown] = useState(0);
  return (
    <div className="minutes">
      <style>{css}</style>
      <p role="status">{landed[thrown % landed.length]}</p>
      <FoldingPaper label="Fold the sheet" {...props} onThrow={() => setThrown(thrown + 1)} />
    </div>
  );
}
