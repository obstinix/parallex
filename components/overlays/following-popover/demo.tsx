import { useState } from 'react';
import { FollowingPopover } from './react.tsx';

const snail = '<path d="M8 96q34-8 62-8h62q18 0 22-22l4-26q16-4 20 12 2 42-30 48-44 8-140 2-4-4 0-6Z" fill="var(--straw, #c9973a)"/><path d="M164 44q-2-18-10-28M174 46q4-16 16-22" fill="none" stroke="var(--straw, #c9973a)" stroke-width="6" stroke-linecap="round"/><circle cx="153" cy="13" r="7" fill="var(--foreground, #14171c)"/><circle cx="192" cy="21" r="7" fill="var(--foreground, #14171c)"/><path d="M166 70q6 5 12 1" fill="none" stroke="#14171c" stroke-width="3.5" stroke-linecap="round"/><circle cx="82" cy="52" r="46" fill="var(--bronze, #9a4f2b)"/><path d="M82 52q0-9 9-9 13 2 12 16-3 18-22 17-24-4-22-28 5-28 32-27 30 4 31 34" fill="none" stroke="var(--card, #eef0f2)" stroke-width="7" stroke-linecap="round"/>';
const remark = ({ x, y, speed }: { x: number; y: number; speed: number }, before: string) => {
  if (speed > 900) return 'Not so fast!';
  if (speed > 260 && before === 'Not so fast!') return before;
  if (y < 0.3) return 'One can see the neighbours from up here.';
  if (x < 0.25) return 'I was here on Monday.';
  if (x > 0.75) return 'So this is the right-hand side. People talk about it.';
  if (y > 0.82) return 'Damp. Very nice.';
  return 'Put me anywhere. I have time.';
};

const css = `
.garden { width: 100%; height: 100vh; font-size: 19px; font-weight: 560; line-height: 1.25; }
.garden .bubble-anchor svg { display: block; width: clamp(130px, 24vw, 190px); }
`;

export function Demo(props: object) {
  const [said, setSaid] = useState('Put me anywhere. I have time.');
  return (
    <div className="garden">
      <style>{css}</style>
      <FollowingPopover label="A snail. Arrow keys move it" {...props} onMove={(place) => setSaid((before) => remark(place, before))} anchor={<svg viewBox="0 0 204 108" aria-hidden="true" dangerouslySetInnerHTML={{ __html: snail }} />}>
        {said}
      </FollowingPopover>
    </div>
  );
}
