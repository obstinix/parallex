import { useState } from 'react';
import { type Side, SwipeToAct } from './react.tsx';

const texts: [string, string, string][] = [
  ['a', '07:12', 'Are you awake?'],
  ['b', '07:14', 'You are not awake.'],
  ['c', '09:40', 'Your father has found the ladder.'],
  ['d', '10:05', 'Call me. It is not urgent.'],
  ['e', '10:06', 'It is a bit urgent.'],
  ['f', '10:31', 'We have found the rest of the ladder.'],
];

const signs = {
  heart: '<path d="M12 20.5C5 15.2 2.5 11.8 2.5 8.4 2.5 5.6 4.6 3.6 7.1 3.6c2 0 3.7 1.1 4.9 3 1.2-1.9 2.9-3 4.9-3 2.5 0 4.6 2 4.6 4.8 0 3.4-2.5 6.8-9.5 12.1Z" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12 7v5.4l3.6 2.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
};
const Sign = ({ of, word }: { of: keyof typeof signs; word: string }) => (
  <span className="mum-sign">
    <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: signs[of] }} /> {word}
  </span>
);

const css = `
.mum { align-self: start; box-sizing: border-box; width: min(460px, 100vw); min-height: 100vh; padding-top: clamp(14px, 11vh, 90px); }
.mum-sign { display: flex; align-items: center; gap: 9px; }
.mum-sign svg { width: 25px; height: 25px; }
.mum header { display: flex; align-items: baseline; justify-content: space-between; min-height: 60px; padding: 0 24px 12px; }
.mum h2 { margin: 0; font-size: 46px; font-weight: 640; font-stretch: 82%; letter-spacing: -0.045em; line-height: 1; }
.mum header button { padding: 8px 14px 9px; border: 0; border-radius: 99px; background: var(--foreground); color: var(--card); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
.mum header button:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.mum-text { display: grid; grid-template-columns: 1fr auto; gap: 16px; margin: 0; padding: 19px 24px 20px; border-top: 2px solid var(--background); font-size: 19px; line-height: 1.3; }
.mum-text time { padding-top: 2px; color: var(--slate); font-size: 15px; font-variant-numeric: tabular-nums; }
.mum [data-side='right'].swipe-act { --tint: var(--peacock); --on-tint: var(--card); }
.mum [data-side='left'].swipe-act { --tint: var(--straw); --on-tint: #14171c; }
.mum-done { margin: 0; padding: 26px 24px; font-size: 19px; }
`;

export function Demo(props: object) {
  const [rows, setRows] = useState(texts);
  const [gone, setGone] = useState<{ text: (typeof texts)[number]; side: Side }[]>([]);
  return (
    <div className="mum">
      <style>{css}</style>
      <header>
        <h2>Mum</h2>
        {gone.length > 0 && (
          <button
            type="button"
            onClick={() => {
              const back = gone.at(-1)!.text;
              setRows(texts.filter((text) => text === back || rows.includes(text)));
              setGone(gone.slice(0, -1));
            }}
          >
            Undo {gone.at(-1)!.side === 'right' ? 'heart' : 'later'}
          </button>
        )}
      </header>
      <SwipeToAct
        label="Messages from Mum"
        {...props}
        right={<Sign of="heart" word="Heart" />}
        left={<Sign of="clock" word="Later" />}
        onAct={(id, side) => {
          setGone([...gone, { text: texts.find((text) => text[0] === id)!, side }]);
          setRows(rows.filter((text) => text[0] !== id));
        }}
        rows={rows.map(([id, time, text]) => ({
          id,
          body: (
            <p className="mum-text">
              {text} <time>{time}</time>
            </p>
          ),
        }))}
      />
      {!rows.length && <p className="mum-done">That was all. She is typing.</p>}
    </div>
  );
}
