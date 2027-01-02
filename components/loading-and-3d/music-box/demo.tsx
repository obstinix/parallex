import { useState } from 'react';
import { MusicBox } from './react.tsx';

const css = `
.cot { display: grid; justify-items: center; width: min(460px, 94vw); font-size: 20px; }
.cot svg { width: 120px; height: 62px; overflow: visible; }
.cot p { min-height: 1.5em; margin: 0; font-weight: 600; text-align: center; }
.cot label { display: flex; align-items: center; gap: 9px; min-height: 44px; font-size: 16px; cursor: pointer; }
.cot input { width: 20px; height: 20px; margin: 0; accent-color: var(--foreground); }
`;

const lullaby: readonly (readonly number[])[] = [
  [0, 9], [], [11], [9], [2, 6], [], [4], [6], [1, 7], [],
  [9], [7], [4], [], [3], [4], [0, 6], [], [7], [9],
  [2, 11], [], [13], [14], [4, 13], [], [11], [9], [3, 10], [],
  [11], [13], [5, 14], [], [11], [9], [0, 6], [7], [9], [],
];

const hush = (awake: number) => ['She is wide awake.', 'She is pretending.', 'One eye is closing.', 'Nearly.', 'She is asleep. Do not stop.'][Math.min(4, Math.floor(awake / 16))]!;

const lids = (heard: number) => {
  const shut = Math.min(1, heard / 64) * 12.5;
  return [49, 71].map((x) => `M${x - 7} 26.5h14v${shut.toFixed(1)}h-14Z`).join('');
};

export function Demo(props: object) {
  const [heard, setHeard] = useState(0);
  const [sound, setSound] = useState(false);
  return (
    <div className="cot">
      <style>{css}</style>
      <svg viewBox="0 0 120 62" aria-hidden="true">
        <circle cx="60" cy="34" r="27" fill="#e8b48c" />
        <path d="M60 7c-9-9 5-11 1-4" fill="none" stroke="#5a3a22" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="49" cy="33" r="5.4" fill="#14171c" />
        <circle cx="71" cy="33" r="5.4" fill="#14171c" />
        <path className="cot-lids" fill="#e8b48c" d={lids(heard)} />
        <path d="M54 46q6 4 12 0" fill="none" stroke="#14171c" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <MusicBox label="Lullaby" tune={lullaby} {...props} sound={sound} onNote={() => setHeard((now) => now + 1)} />
      <p role="status">{hush(heard)}</p>
      <label><input type="checkbox" checked={sound} onChange={(event) => setSound(event.target.checked)} />Sound</label>
    </div>
  );
}
