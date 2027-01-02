import { useEffect, useRef, useState } from 'react';
import { ToastStack } from './react.tsx';

const sayings = ['Your toast is ready.', 'Your toast is still ready.', 'It is getting cold.', 'Somebody else is looking at it.', 'It has been eaten.', 'Shall I make you another?'];

const css = `
.kitchen { display: grid; justify-items: center; align-content: end; width: min(390px, 90vw); height: min(520px, 94vh); }
.slot { position: relative; box-sizing: border-box; width: 100%; padding: 0 26px; clip-path: inset(-600px -600px 0 -600px); font-size: 18px; font-weight: 560; line-height: 1.25; }
.toaster { position: relative; z-index: 1; display: grid; place-items: center; box-sizing: border-box; width: 100%; height: 148px; border-radius: 34px 34px 14px 14px; background: var(--foreground); }
.toaster::before { position: absolute; top: 0; left: 9%; width: 82%; height: 9px; border-radius: 0 0 9px 9px; background: var(--slate); content: ''; }
.toaster button { min-height: 54px; padding: 0 28px; border: 0; border-radius: 99px; background: var(--card); color: var(--foreground); font: inherit; font-size: 18px; font-weight: 600; cursor: pointer; }
.toaster button[aria-disabled='true'] { background: var(--slate); color: var(--card); cursor: progress; }
.toaster button:focus-visible { outline: 2px solid var(--card); outline-offset: 3px; }
.toaster button {
  transition: translate 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.toaster button:active {
  translate: 0 6px;
  transition-duration: 0s;
}
@media (hover: hover) {
  .toaster button:hover {
    background-color: color-mix(in srgb, var(--background, #dde1e5), var(--foreground, #14171c) 12%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .toaster button {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const made = useRef(0);
  const ready = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [down, setDown] = useState(false);
  const [toasts, setToasts] = useState<{ id: string; text: string }[]>([]);
  useEffect(() => () => clearTimeout(ready.current), []);
  const press = () => {
    if (down) return;
    setDown(true);
    ready.current = setTimeout(() => {
      setDown(false);
      setToasts((before) => [...before, { id: String(made.current), text: sayings[made.current++ % sayings.length]! }]);
    }, 420);
  };
  return (
    <div className="kitchen">
      <style>{css}</style>
      <div className="slot">
        <ToastStack {...props} toasts={toasts} onGone={(id) => setToasts((before) => before.filter((toast) => toast.id !== id))} />
      </div>
      <div className="toaster">
        <button type="button" aria-disabled={down} onClick={press}>{down ? 'Toasting' : 'Push it down'}</button>
      </div>
    </div>
  );
}
