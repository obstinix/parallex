import { useState } from 'react';
import { PulledThread } from './react.tsx';

const css = `
.warm { display: grid; gap: 8px; width: min(900px, 94vw); }
.warm-wool { height: min(470px, 66vh); }
.warm p { min-height: 1.4em; margin: 0; font-size: 20px; font-weight: 560; letter-spacing: -0.01em; text-align: center; }
`;

const said = (share: number) => (share <= 0 ? 'Please do not pull the thread.' : share < 0.5 ? 'I did say please.' : share < 1 ? 'That took all winter.' : 'Now it is wool again.');

export function Demo(props: object) {
  const [share, setShare] = useState(0);
  return (
    <div className="warm">
      <style>{css}</style>
      <div className="warm-wool">
        <PulledThread {...props} word="warm" label="Loose thread" onUnravel={setShare} />
      </div>
      <p role="status">{said(share)}</p>
    </div>
  );
}
