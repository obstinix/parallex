import { useState } from 'react';
import { Bell } from './react.tsx';

const css = `
.counter { display: grid; justify-items: center; width: min(420px, 90vw); font-size: 20px; }
.counter-wall { position: relative; display: grid; justify-items: center; width: 100%; padding-top: 34px; }
.counter-wall::before { position: absolute; top: 20px; left: 50%; width: 190px; height: 12px; margin-left: -95px; border-radius: 99px; background: #3a3027; content: ''; }
.counter-sign { margin: 4px 0 0; padding: 14px 24px 16px; border-radius: 10px; background: #1b5e48; color: #f7ecd2; font-size: 30px; font-weight: 700; font-stretch: 84%; letter-spacing: -.02em; line-height: 1.05; text-align: center; }
.counter p[role=status] { min-height: 1.4em; margin: 20px 0 10px; font-weight: 560; }
.counter label { display: flex; align-items: center; gap: 9px; min-height: 44px; font-size: 16px; cursor: pointer; }
.counter input { width: 20px; height: 20px; margin: 0; accent-color: var(--foreground); }
`;

const said = (times: number) => ['There is nobody here.', 'Somebody is coming.', 'They heard you.', 'They are hiding now.', 'Nobody works here any more.'][Math.min(4, times)];

export function Demo(props: object) {
  const [times, setTimes] = useState(0);
  const [sound, setSound] = useState(false);
  return (
    <div className="counter">
      <style>{css}</style>
      <div className="counter-wall" onClick={(event) => (event.target as Element).closest('.bell') && setTimes(times + 1)}>
        <Bell label="Ring for service" {...props} sound={sound} />
        <p className="counter-sign">Ring for service</p>
      </div>
      <p role="status">{said(times)}</p>
      <label><input type="checkbox" checked={sound} onChange={(event) => setSound(event.target.checked)} />Sound</label>
    </div>
  );
}
