import { useState } from 'react';
import { MarbleMachine, type MarbleTouch } from './react.tsx';

const css = `
.office { display: grid; justify-items: center; gap: 14px; width: min(900px, 94vw); }
.office-wall { width: 100%; height: min(580px, 100vh - 110px); border-radius: 22px; overflow: hidden; background: radial-gradient(circle, #a83f27 0 3px, transparent 3.6px) 0 0 / 36px 36px, #e4694a; color: #17233f; }
.office-wall :is(button, .days, .meter) { box-sizing: border-box; margin: 0; border: 0; font-family: inherit; font-size: 22px; font-weight: 680; line-height: 1; font-stretch: 84%; letter-spacing: -.02em; color: #17233f; box-shadow: 0 9px 12px -3px rgb(60 14 0 / .42); }
.office-wall :focus-visible { outline: 3px solid #17233f; outline-offset: 3px; }
.office h3 { left: 30px; top: 24px; width: 330px; margin: 0; font-size: 42px; font-weight: 700; font-stretch: 80%; letter-spacing: -.04em; line-height: .96; }
.lunch { left: 634px; top: 15.2%; width: 190px; height: 62px; padding: 0 24px; border-radius: 99px; background: #f6ecd6; rotate: -8deg; text-align: left; }
.lunch::after { position: absolute; top: 11px; right: 11px; width: 66px; height: 40px; border-radius: 99px; background: radial-gradient(circle at 20px 50%, #17233f 0 14px, transparent 15px), #c9bfa8; content: ''; }
.lunch[aria-checked=true]::after { background: radial-gradient(circle at 46px 50%, #f6ecd6 0 14px, transparent 15px), #2f7f5b; }
.meter { left: 196px; top: 35.5%; width: 440px; height: 46px; padding: 0 18px; border-radius: 99px; background: linear-gradient(#f3c63f 0 0) left / var(--full) 100% no-repeat, #f6ecd6; rotate: -5deg; display: flex; align-items: center; justify-content: space-between; overflow: hidden; }
.days { left: 14px; top: 54.8%; width: 384px; height: 60px; padding: 7px; border-radius: 16px; background: #17233f; rotate: 6deg; display: grid; grid-template-columns: repeat(5, 1fr); }
.office-wall .days button { border-radius: 10px; background: none; color: #f6ecd6; box-shadow: none; }
.office-wall .days button[aria-pressed=true] { background: #f3c63f; color: #17233f; }
.clock { left: 384px; top: 66.2%; width: 124px; height: 124px; padding: 0; border-radius: 50%; background: #f6ecd6; }
.clock svg { width: 100%; height: 100%; display: block; fill: none; stroke: #17233f; stroke-linecap: round; }
.approve { left: 524px; top: 79.5%; width: 236px; height: 60px; padding: 0 20px; border-radius: 18px; background: #f3c63f; rotate: 5deg; white-space: nowrap; }
.office > button { min-height: 46px; padding: 0 22px; border: 0; border-radius: 99px; background: var(--foreground); color: var(--card); font: inherit; font-size: 18px; font-weight: 600; cursor: pointer; }
.office > button:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
@media (max-width: 820px) {
.office h3 { left: 18px; top: 18px; width: 180px; font-size: 27px; }
.office-wall :is(button, .days, .meter) { font-size: 18px; }
.lunch { left: auto; right: 58px; top: 18.6%; width: 138px; height: 48px; padding: 0 16px; }
.lunch::after { top: 4px; right: 7px; scale: .78; transform-origin: 100% 50%; }
.meter { left: 42px; top: 33.1%; width: min(calc(100% - 140px), 440px); height: 38px; }
.days { left: 10px; top: 48.3%; width: min(calc(100% - 136px), 440px); height: 50px; padding: 6px; }
.clock { left: auto; right: 48px; top: 60.3%; width: 78px; height: 78px; }
.approve { left: auto; right: 64px; top: 79.0%; width: 168px; rotate: -5deg; height: 50px; padding: 0 12px; }
}
@media (min-width: 560px) and (max-width: 820px) {
.meter { width: calc(100% - 205px); }
.days { top: 53.8%; }
.clock { top: 63%; right: 96px; }
.approve { top: 85%; right: 86px; rotate: 5deg; }
}
@media (max-width: 820px) and (max-height: 620px) {
.office h3 { top: 15px; width: auto; font-size: 19px; }
.lunch { top: 58px; }
.meter { top: 128px; }
.days { top: 210px; }
.clock { top: 284px; }
.approve { right: auto; left: 30px; top: 326px; width: 150px; rotate: 5deg; }
}
`;

const days = ['Mo', 'Tu', 'We', 'Th', 'Fr'];

export function Demo(props: object) {
  const [running, setRunning] = useState(true);
  const [lunch, setLunch] = useState(false);
  const [full, setFull] = useState(40);
  const [day, setDay] = useState(0);
  const [hour, setHour] = useState(9);
  const [approved, setApproved] = useState(0);

  function touch({ part, along, landed }: MarbleTouch) {
    const name = part.dataset.part;
    if (name === 'meter') setFull(Math.round(along * 100));
    if (name === 'days') setDay(Math.min(4, Math.floor(along * 5)));
    if (!landed) return;
    if (name === 'lunch') setLunch((on) => !on);
    if (name === 'clock') setHour((now) => now + 1);
    if (name === 'approve') setApproved((many) => many + 1);
  }

  return (
    <div className="office">
      <style>{css}</style>
      <div className="office-wall">
        <MarbleMachine label="The office" {...props} running={running} onTouch={touch}>
          <h3 data-through>Nobody is in today. The marbles cope.</h3>
          <button type="button" className="lunch" data-part="lunch" role="switch" aria-checked={lunch} onClick={() => setLunch(!lunch)}>Lunch</button>
          <div className="meter" data-part="meter" style={{ '--full': `${full}%` } as object}><span>Concentration</span><span>{full} %</span></div>
          <div className="days" data-part="days">
            {days.map((name, index) => (
              <button key={name} type="button" aria-pressed={day === index} onClick={() => setDay(index)}>{name}</button>
            ))}
          </div>
          <button type="button" className="clock" data-part="clock" aria-label={`Clock, ${((hour - 1) % 12) + 1} o’clock`} onClick={() => setHour(hour + 1)}>
            <svg viewBox="-50 -50 100 100" aria-hidden="true">
              <path d="M0-42v5M42 0h-5M0 42v-5M-42 0h5" strokeWidth="4" />
              <path d="M0 0v-32" strokeWidth="4" />
              <path d="M0 0v-21" strokeWidth="7" style={{ rotate: `${hour * 30}deg`, transition: 'rotate 260ms cubic-bezier(.3, 1.8, .5, 1)' }} />
            </svg>
          </button>
          <button type="button" className="approve" data-part="approve" onClick={() => setApproved(approved + 1)}>Approved {approved}</button>
        </MarbleMachine>
      </div>
      <button type="button" onClick={() => setRunning(!running)}>{running ? 'Send the marbles home' : 'Back to work'}</button>
    </div>
  );
}
