import { useState } from 'react';
import { SplitAction } from './react.tsx';

const shares = ['Yours', 'Mine', 'Also mine', 'For later'];
const verdicts = ['Eaten. That was fair.', 'Eaten. Nobody saw.', 'Eaten. You cannot leave it lying about.', 'It is later. Eaten.'];

const css = `
.sharing { display: grid; justify-items: center; width: min(560px, 82vw); }
.sharing p { margin: 30px 0 0; min-height: 1.3em; font-size: 19px; text-align: center; }
`;

export function Demo(props: object) {
  const [eaten, setEaten] = useState('');
  return (
    <div className="sharing">
      <style>{css}</style>
      <SplitAction {...props} actions={shares} onAct={setEaten}>Share it</SplitAction>
      <p role="status">{eaten ? verdicts[shares.indexOf(eaten)] : ''}</p>
    </div>
  );
}
