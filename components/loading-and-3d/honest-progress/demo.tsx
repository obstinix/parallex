import { useEffect, useRef, useState } from 'react';
import { HonestProgress } from './react.tsx';

const boxes = ['Books', 'Books', 'Plates', 'Books', 'The lamp', 'Shoes', 'Books', 'Cables', 'A cactus', 'Books', 'Winter', 'Books', 'Nobody knows', 'Books', 'The dog', 'More cables', 'Books', 'The key'];
const paces = [290, 270, 450, 280, 210, 250, 300, 630, 360, 270, 290, 260, 430, 240, 340, 290, 230, 210];

const css = `
.van { width: min(640px, 88vw); }
.van .guess-words { margin-bottom: 26px; font-size: clamp(30px, 6.6vw, 56px); font-weight: 640; font-stretch: 82%; letter-spacing: -0.045em; line-height: 1.02; min-height: 2.04em; display: flex; align-items: end; }
.van-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 20px; margin-top: 26px; font-size: 18px; }
.van-foot p { margin: 0; }
.van-foot div { display: flex; gap: 8px; }
.van-foot button { min-height: 48px; padding: 0 22px; border: 0; border-radius: 99px; background: var(--foreground); color: var(--card); font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
.van-foot button:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.van-foot button[aria-pressed='true'] { background: #a32b25; color: #fff; }
.van-foot button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.van-foot button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .van-foot button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .van-foot button {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const [done, setDone] = useState(0);
  const [busy, setBusy] = useState(false);
  const [resting, setResting] = useState(false);
  const next = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    clearTimeout(next.current);
    if (!busy || resting || done >= boxes.length) return;
    next.current = setTimeout(() => setDone(done + 1), done ? paces[done]! : 60);
    return () => clearTimeout(next.current);
  }, [busy, resting, done]);
  const all = done >= boxes.length;
  return (
    <div className="van">
      <style>{css}</style>
      <HonestProgress label="Boxes in the van" {...props} done={done} of={boxes.length} />
      <div className="van-foot">
        <p>{done ? `${done} of ${boxes.length} boxes. ${boxes[done - 1]}.` : `${boxes.length} boxes, and Piet.`}</p>
        <div>
          {busy && !all && <button type="button" aria-pressed={resting} onClick={() => setResting(!resting)}>Piet rests</button>}
          {(!busy || all) && (
            <button
              type="button"
              onClick={() => {
                setDone(0);
                setResting(false);
                setBusy(true);
              }}
            >
              {all ? 'Move again' : 'Load the van'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
