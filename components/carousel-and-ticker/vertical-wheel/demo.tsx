import { useState } from 'react';
import { VerticalWheel } from './react.tsx';

const two = (value: number) => String(value).padStart(2, '0');
const hours = Array.from({ length: 24 }, (_, i) => two(i));
const minutes = Array.from({ length: 12 }, (_, i) => two(i * 5));
const now = 23 * 60 + 15;

const css = `
.alarm { display: grid; justify-items: center; gap: 22px; }
.alarm-clock { position: relative; display: flex; align-items: center; gap: 0.12em; padding: 0 0.5em; border-radius: 26px; background: var(--foreground); color: var(--card); font-size: clamp(52px, 13vw, 74px); font-weight: 620; font-stretch: 84%; letter-spacing: -0.03em; }
.alarm-clock::before { position: absolute; inset: 50% 12px auto; height: 78px; border-radius: 14px; background: color-mix(in oklab, var(--card) 13%, transparent); content: ''; translate: 0 -50%; }
.alarm-clock b { margin-top: -0.12em; font-weight: inherit; }
.alarm p { margin: 0; text-align: center; }
`;

export function Demo(props: object) {
  const [hour, setHour] = useState(6);
  const [minute, setMinute] = useState(8);
  const left = (hour * 60 + minute * 5 - now + 1440) % 1440;
  const words = left < 240 ? 'That is hardly worth lying down for.' : left > 660 ? 'Somebody will come and check on you.' : 'You have slept worse.';
  return (
    <div className="alarm">
      <style>{css}</style>
      <div className="alarm-clock" role="group" aria-label="Alarm">
        <VerticalWheel label="Hour" {...props} options={hours} start={6} onPick={setHour} row={78} />
        <b aria-hidden="true">:</b>
        <VerticalWheel label="Minute" {...props} options={minutes} start={8} onPick={setMinute} row={78} />
      </div>
      <p>
        It is 23:15 now. {Math.floor(left / 60)} h {two(left % 60)} min of sleep.
        <br />
        {words}
      </p>
    </div>
  );
}
