import { useEffect, useRef, useState } from 'react';
import { FilingsLoader } from './react.tsx';

const places = ['He was behind the van.', 'He was in front of the van.', 'He was looking for you.', 'He says he was never gone.'];

const css = `
.search { display: grid; justify-items: center; width: min(400px, 84vw); }
.search-dish { width: min(330px, 74vw, 52vh); padding: 14px; border-radius: 50%; background: var(--card); }
.search p { margin: 24px 0 18px; min-height: 1.1em; font-size: clamp(26px, 6vw, 38px); font-weight: 640; font-stretch: 84%; letter-spacing: -0.035em; line-height: 1.1; text-align: center; }
.search button { min-height: 50px; padding: 0 26px; border: 0; border-radius: 99px; background: var(--foreground); color: var(--card); font: inherit; font-size: 17px; font-weight: 600; cursor: pointer; }
.search button[aria-disabled='true'] { background: var(--slate); cursor: progress; }
.search button:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
`;

export function Demo(props: object) {
  const [busy, setBusy] = useState<boolean | null>(null);
  const [times, setTimes] = useState(0);
  const found = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(found.current), []);
  return (
    <div className="search">
      <style>{css}</style>
      <div className="search-dish">
        <FilingsLoader label="Looking for Piet" {...props} busy={busy} />
      </div>
      <p role="status">{busy === null ? 'Where is Piet?' : busy ? 'Looking' : places[(times - 1) % places.length]}</p>
      <button
        type="button"
        aria-disabled={busy === true}
        onClick={() => {
          if (busy) return;
          setBusy(true);
          setTimes(times + 1);
          found.current = setTimeout(() => setBusy(false), 2600);
        }}
      >
        {times ? 'Look again' : 'Look for him'}
      </button>
    </div>
  );
}
