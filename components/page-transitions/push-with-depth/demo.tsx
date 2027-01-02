import { useState } from 'react';
import { PushWithDepth } from './react.tsx';

const halls = [
  { title: 'Chair', says: 'Beech, 1911. Please do not sit on it.', wall: '#d5dae0', floor: '#8c6a4a', ink: '#14171c' },
  { title: 'Better chair', says: 'Velvet, 1934. Please do not sit on it either.', wall: '#6a2c63', floor: '#3a2a24', ink: '#eef0f2' },
  { title: 'Chair you may sit on', says: 'Plastic, last year. Nobody does.', wall: '#c9973a', floor: '#7a5a24', ink: '#14171c' },
  { title: 'Chair', says: 'Out of order.', wall: '#1d4e9e', floor: '#16233c', ink: '#eef0f2' },
];

const seats = [
  '<path d="M-96-330h22l12 210h-24ZM96-330H74L62-120h24Z" fill="#9a4f2b"/><path d="M-90-318h180v34H-90ZM-84-262h168v20H-84ZM-80-218h160v20H-80Z" fill="#b8643a"/><path d="M-110-130h220l8 30h-236Z" fill="#b8643a"/><path d="M-104-100h26l-12 220h-22ZM104-100H78l12 220h22ZM-62-100h18v150h-18ZM62-100H44V50h18Z" fill="#9a4f2b"/><path d="M-84 0H84v14H-84Z" fill="#9a4f2b"/>',
  '<path d="M-150-120q-26-190 150-214 176 24 150 214Z" fill="#c9973a"/><path d="M-120-120q-16-160 120-182 136 22 120 182Z" fill="#dba63f"/><g fill="#9a7020"><circle cx="-50" cy="-236" r="6"/><circle cy="-254" r="6"/><circle cx="50" cy="-236" r="6"/><circle cx="-62" cy="-180" r="6"/><circle cy="-196" r="6"/><circle cx="62" cy="-180" r="6"/></g><path d="M-184-150q0-34 34-34t34 34V50h-68ZM184-150q0-34-34-34t-34 34V50h68Z" fill="#c9973a"/><path d="M-124-90h248q14 40 0 74h-248q-14-34 0-74Z" fill="#dba63f"/><path d="M-128-16h256V54h-256Z" fill="#b98a30"/><path d="M-168 50h30l-10 70h-14ZM168 50h-30l10 70h14Z" fill="#eef0f2"/>',
  '<path d="M-100-310q100-22 200 0 16 110-6 190H-94q-22-80-6-190Z" fill="#9a2f2b"/><path d="M-34-284h68v18h-68Z" fill="#c9973a"/><path d="M-116-130q116-20 232 0l6 40q-122 20-244 0Z" fill="#b53a35"/><path d="M-96-84h18l-26 204h-16ZM96-84H78l26 204h16ZM-58-80h14l-8 150h-14ZM58-80H44l8 150h14Z" fill="#eef0f2"/>',
  '<g transform="rotate(-9 110 110)"><path d="M-96-330h22l12 210h-24ZM96-330H74L62-120h24Z" fill="#c3cad1"/><path d="M-90-318h180v34H-90Z" fill="#eef0f2"/><path d="M-84-262h168v20H-84Z" fill="#eef0f2" transform="rotate(14 84 -252)"/><path d="M-110-130h220l8 30h-236Z" fill="#eef0f2"/><path d="M104-100H78l12 220h22ZM-62-100h18v150h-18ZM62-100H44V50h18Z" fill="#c3cad1"/></g><path d="M-250 102l210-16 2 22-210 14Z" fill="#c3cad1"/>',
];

const rope = '<path d="M-14 0h28v-250h-28ZM-46 0h92v-16h-92Z" fill="#c9973a"/><circle cy="-262" r="24" fill="#c9973a"/>';
const barrier = `<g transform="translate(90 560)">${rope}</g><g transform="translate(870 560)">${rope}</g><path d="M104 330q376 190 752 0" fill="none" stroke="#9a2f2b" stroke-width="20" stroke-linecap="round"/>`;

const css = `
.museum { width: 100%; height: 100vh; }
.hall { position: relative; height: 100%; background: linear-gradient(var(--wall) 0 74%, #14171c 0 calc(74% + 3px), var(--floor) 0); color: var(--ink); overflow: clip; }
.hall-number { position: absolute; top: -3%; left: 50%; margin: 0; font-size: min(74vh, 82vw); font-weight: 680; font-stretch: 78%; letter-spacing: -0.07em; line-height: 0.9; opacity: 0.16; translate: -50% 0; }
.hall > svg { position: absolute; bottom: 0; left: 50%; width: max(100%, 130vh); height: 100%; translate: -50% 0; overflow: visible; pointer-events: none; }
.hall-card { position: absolute; top: max(6%, 24px); left: max(5%, 20px); max-width: min(330px, 74%); }
.hall-card h2 { margin: 0; font-size: clamp(34px, 6vw, 68px); font-weight: 640; font-stretch: 82%; letter-spacing: -0.045em; line-height: 0.92; }
.hall-card p { margin: 12px 0 0; font-size: 17px; line-height: 1.3; }
.hall nav { position: absolute; right: max(5%, 20px); top: max(6%, 24px); display: flex; gap: 8px; }
.hall button { display: grid; place-items: center; width: 52px; height: 52px; border: 0; border-radius: 50%; background: #14171c; color: #eef0f2; cursor: pointer; }
.hall button:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
@media (max-width: 600px) { .hall nav { top: auto; bottom: 18px; } .hall-card { max-width: 82%; } }
.hall button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.hall button:active {
  scale: 0.9;
  transition-duration: 0s;
}
@media (hover: hover) {
  .hall button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .hall button {
    transition: none;
  }
}
`;

const arrow = (turn: number) => (
  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" style={{ rotate: `${turn}deg` }}>
    <path d="M3 11h15M12 5l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function Demo(props: object) {
  const [at, setAt] = useState(0);
  return (
    <div className="museum">
      <style>{css}</style>
      <PushWithDepth
        {...props}
        at={at}
        onMove={setAt}
        pages={halls.map(({ title, says, wall, floor, ink }, index) => (
          <section key={says} className="hall" aria-label={`Room ${index + 1}`} style={{ '--wall': wall, '--floor': floor, '--ink': ink } as object}>
            <p className="hall-number" data-depth="-0.55" aria-hidden="true">{index + 1}</p>
            <svg viewBox="0 0 960 600" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
              <g data-depth="0.12" dangerouslySetInnerHTML={{ __html: `<g transform="translate(480 426)">${seats[index]}</g>` }} />
              {index !== 2 && <g data-depth="0.6" dangerouslySetInnerHTML={{ __html: barrier }} />}
            </svg>
            <div className="hall-card">
              <h2>{title}</h2>
              <p>{says}</p>
            </div>
            <nav aria-label="Rooms">
              {index > 0 && <button type="button" aria-label={`Back to room ${index}`} onClick={() => setAt(index - 1)}>{arrow(180)}</button>}
              {index < halls.length - 1 && <button type="button" aria-label={`On to room ${index + 2}`} onClick={() => setAt(index + 1)}>{arrow(0)}</button>}
            </nav>
          </section>
        ))}
      />
    </div>
  );
}
