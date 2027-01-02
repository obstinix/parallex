import { useState } from 'react';
import { SnapToTarget } from './react.tsx';

const css = `
.intercom { display: grid; grid-template-columns: 148px 190px 92px; gap: 22px; align-items: center; padding: 46px 54px; }
.intercom-rooms { display: grid; gap: 14px; }
.intercom button { border: 0; background: var(--card); color: var(--foreground); font: inherit; font-size: 16px; font-weight: 550; }
.intercom button[aria-pressed='true'] { background: var(--foreground); color: var(--card); }
.intercom-rooms button { height: 46px; border-radius: 99px; }
.intercom .intercom-talk { width: 190px; height: 190px; border-radius: 50%; font-size: 24px; letter-spacing: -0.02em; }
.intercom-side { display: grid; gap: 14px; }
.intercom-side button { width: 92px; height: 66px; border-radius: 12px; display: grid; place-items: center; }
.intercom-gate { grid-column: 1 / -1; height: 58px; border-radius: 8px; }
.intercom svg { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
@media (max-width: 560px) {
  .intercom { grid-template-columns: 1fr 1fr; justify-items: stretch; padding: 24px; gap: 18px; }
  .intercom .intercom-talk { width: 148px; height: 148px; justify-self: center; }
  .intercom-side { grid-column: 1 / -1; grid-template-columns: 1fr 1fr; }
  .intercom-side button { width: 100%; }
}
`;

export function Demo(props: object) {
  const [room, setRoom] = useState('Kitchen');
  const [talking, setTalking] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [gate, setGate] = useState(false);
  return (
    <SnapToTarget {...props}>
      <style>{css}</style>
      <div className="intercom" role="group" aria-label="House intercom">
        <div className="intercom-rooms">
          {['Kitchen', 'Workshop', 'Attic'].map((name) => (
            <button key={name} type="button" aria-pressed={room === name} onClick={() => setRoom(name)}>{name}</button>
          ))}
        </div>
        <button type="button" className="intercom-talk" aria-pressed={talking} onClick={() => setTalking(!talking)}>
          {talking ? 'Talking' : 'Talk'}
        </button>
        <div className="intercom-side">
          <button type="button" aria-label="Quiet" aria-pressed={quiet} onClick={() => setQuiet(!quiet)}>
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4 9.5v5h4l5 4v-13l-5 4ZM17 9.5l4 5m0-5-4 5" /></svg>
          </button>
          <button type="button" aria-label="Ring">
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15ZM10 21h4" /></svg>
          </button>
        </div>
        <button type="button" className="intercom-gate" aria-pressed={gate} onClick={() => setGate(!gate)}>
          {gate ? 'Gate open' : 'Open the gate'}
        </button>
      </div>
    </SnapToTarget>
  );
}
