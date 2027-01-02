import { useState } from 'react';
import { Checkbox } from './react.tsx';

const css = `
.pad { position: relative; box-sizing: border-box; width: min(430px, 92vw); padding: 74px 30px 26px 62px; border-radius: 6px 6px 20px 6px; background: repeating-linear-gradient(transparent 0 55px, #a9c3d6 55px 57px) 0 62px, #fbf7ea; box-shadow: 0 2px 0 #e3dcc4, 0 16px 34px rgb(40 30 10 / .2); color: #14171c; }
.pad::before { position: absolute; inset: 0 auto 0 46px; width: 2px; background: #e08a84; content: ''; }
.pad h3 { position: absolute; top: 12px; left: 62px; margin: 0; font-size: 30px; font-weight: 680; font-stretch: 84%; letter-spacing: -.03em; }
.pad ul { margin: 0; padding: 0; list-style: none; }
.pad li { display: grid; align-items: center; height: 57px; font-size: 19px; font-weight: 540; }
.pad li:first-child { font-weight: 680; }
.pad .check { width: 100%; }
.pad p { margin: 14px 0 0; font-size: 16px; }
`;

const first = [['Make a list', true], ['Tick something', false], ['Rub it out again', false], ['Lie down', false]] as const;

export function Demo(props: object) {
  const [done, setDone] = useState(() => first.map(([, on]) => on as boolean));
  const many = done.filter(Boolean).length;
  const all = many === done.length;
  return (
    <div className="pad">
      <style>{css}</style>
      <h3>Today</h3>
      <ul>
        <li>
          <Checkbox {...props} checked={all} mixed={many > 0 && !all} onCheckedChange={() => setDone(done.map(() => !all))}>Everything</Checkbox>
        </li>
        {first.map(([text], index) => (
          <li key={text}>
            <Checkbox {...props} checked={done[index]!} onCheckedChange={(on) => setDone(done.map((each, n) => (n === index ? on : each)))}>{text}</Checkbox>
          </li>
        ))}
      </ul>
      <p role="status">{all ? 'Done. Now what?' : `${many} of ${done.length} done`}</p>
    </div>
  );
}
