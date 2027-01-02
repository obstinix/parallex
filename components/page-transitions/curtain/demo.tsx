import { useState } from 'react';
import { Curtain } from './react.tsx';

const acts = [
  { act: 'Act one', says: 'A kitchen in 1962.', next: 'Curtain', chair: 356, turn: 1, hour: [0, -17], kettle: 590, sky: '#1d4e9e' },
  { act: 'Act two', says: 'The same kitchen. Somebody has moved the chair.', next: 'Play it again', chair: 612, turn: -1, hour: [15, 8], kettle: 590, sky: '#14171c' },
];

function kitchen({ chair, turn, hour, kettle, sky }: (typeof acts)[number]) {
  const tiles = Array.from({ length: 15 }, (_, i) => `M${i * 72 - 40} 470 ${i * 108 - 290} 640`).join('');
  return `<path d="M0 0h960v470H0Z" fill="#dbc08a"/><path d="M0 470h960v130H0Z" fill="#8f5a3a"/><path d="${tiles}M0 508h960M0 556h960" stroke="#6f4128" stroke-width="4"/>
    <path d="M0 452h960v18H0Z" fill="#6f4128"/>
    <path d="M712 120h170v176H712Z" fill="${sky}"/><path d="M797 120v176M712 206h170" stroke="#eef0f2" stroke-width="9"/><path d="M704 112h186v192H704Z" fill="none" stroke="#eef0f2" stroke-width="16"/><path d="M690 304h214v14H690Z" fill="#eef0f2"/>${sky === '#14171c' ? '<circle cx="842" cy="160" r="15" fill="#eef0f2"/>' : '<path d="M723 268q20-30 42-12 8-22 24-8v40h-66Z" fill="#eef0f2" opacity=".6"/>'}
    <circle cx="612" cy="146" r="40" fill="#eef0f2" stroke="#14171c" stroke-width="8"/><path d="M612 146l${hour[0]} ${hour[1]}M612 146v-28" stroke="#14171c" stroke-width="6" stroke-linecap="round"/>
    <path d="M${kettle - 34} 336h68l-9-44q-25-16-50 0Z" fill="#14171c"/><path d="M${kettle + 26} 318q28-2 34-26M${kettle - 20} 288q20-34 40 0" fill="none" stroke="#14171c" stroke-width="8" stroke-linecap="round"/>
    <path d="M450 336h230v16H450Z" fill="#eef0f2"/><path d="M468 352h14l-10 152h-12ZM648 352h14l8 152h-12Z" fill="#eef0f2"/><path d="M450 352h230v10H450Z" fill="#c3cad1"/>
    <g transform="translate(${chair} 0) scale(${turn} 1)"><path d="M-44 232h16l10 158h-14ZM-38 250h60v12h-58ZM-36 284h60v12h-58Z" fill="#9a2f2b" transform="translate(-4 0)"/><path d="M-46 386h104v14H-46Z" fill="#9a2f2b"/><path d="M-40 400h12l-6 112h-12ZM42 400h12l10 112H52Z" fill="#9a2f2b"/></g>`;
}

const css = `
.theatre { width: 100%; height: 100vh; }
.scene { position: relative; height: 100%; overflow: hidden; background: #dbc08a; color: #14171c; }
.scene > svg { display: block; width: 100%; height: 100%; }
.scene-words { position: absolute; top: 7%; left: max(9%, 30px); max-width: min(360px, 70%); }
.scene h2 { margin: 0; font-size: clamp(44px, 9vw, 104px); font-weight: 640; font-stretch: 80%; letter-spacing: -0.05em; line-height: 0.86; }
.scene p { margin: 14px 0 0; font-size: 18px; line-height: 1.3; }
.scene button { position: absolute; right: max(9%, 30px); bottom: 6%; height: 48px; padding: 0 24px; border: 0; border-radius: 99px; background: #eef0f2; color: #14171c; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
.scene button:focus-visible { outline: 3px solid #14171c; outline-offset: 3px; }
@media (max-width: 600px) { .scene-words { top: 5%; max-width: 52%; } .scene > svg { object-position: 50% 100%; } }
.scene button {
  transition: translate 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.scene button:active {
  translate: 0 4px;
  transition-duration: 0s;
}
@media (hover: hover) {
  .scene button:hover {
    background-color: color-mix(in srgb, var(--card, #eef0f2), var(--foreground, #14171c) 12%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .scene button {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const [at, setAt] = useState(0);
  return (
    <div className="theatre">
      <style>{css}</style>
      <Curtain
        {...props}
        at={at}
        pages={acts.map((act, index) => (
          <section key={act.act} className="scene" aria-label={act.act}>
            <svg viewBox="0 0 960 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: kitchen(act) }} />
            <div className="scene-words">
              <h2>{act.act}</h2>
              <p>{act.says}</p>
            </div>
            <button type="button" onClick={() => setAt(1 - index)}>{act.next}</button>
          </section>
        ))}
      />
    </div>
  );
}
