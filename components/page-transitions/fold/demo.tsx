import { useState } from 'react';
import { Fold } from './react.tsx';

const contour = (x: number, y: number, r: number) =>
  [1, 0.74, 0.5, 0.28].map((share) => `<path d="M${x - r * share} ${y}q${r * share * 0.1}-${r * share * 0.8} ${r * share} -${r * share * 0.7}t${r * share} ${r * share * 0.62}q-${r * share * 0.1} ${r * share * 0.72}-${r * share} ${r * share * 0.7}t-${r * share}-${r * share * 0.62}Z"/>`).join('');
const trees = (x: number, y: number) => `<path d="M${x} ${y}l11-26 11 26ZM${x + 16} ${y + 14}l11-26 11 26ZM${x - 15} ${y + 16}l11-26 11 26Z"/>`;
const place = (x: number, y: number, name: string, big = false) => `<circle cx="${x}" cy="${y}" r="${big ? 9 : 6}" fill="#14171c"/><text x="${x + 15}" y="${y + 7}" font-size="${big ? 27 : 20}" font-weight="${big ? 680 : 560}" fill="#14171c">${name}</text>`;

const map = `<path d="M0 0h960v600H0Z" fill="#f0e9da"/>
  <path d="M0 430q140-50 250 20t260-10 210 60 240-20v120H0Z" fill="#a9c3df"/><path d="M640 0q-40 110 30 190t-20 170 30 120" fill="none" stroke="#a9c3df" stroke-width="17"/>
  <g fill="none" stroke="#c99a6a" stroke-width="2.5">${contour(220, 190, 170)}${contour(820, 250, 130)}</g>
  <g fill="#8a9b6e">${trees(452, 92)}${trees(500, 150)}${trees(420, 168)}${trees(560, 62)}${trees(852, 420)}</g>
  <g fill="none" stroke-linejoin="round"><path d="M-10 330q170-50 310 0t350-40 320-80" stroke="#14171c" stroke-width="15"/><path d="M-10 330q170-50 310 0t350-40 320-80" stroke="#c9973a" stroke-width="9"/><path d="M300 330q30-120 130-190T500-10M650 290q50 90 170 70" stroke="#14171c" stroke-width="9"/><path d="M300 330q30-120 130-190T500-10M650 290q50 90 170 70" stroke="#f0e9da" stroke-width="5"/></g>
  <path d="M0 150h960M0 300h960M0 450h960M160 0v600M320 0v600M480 0v600M640 0v600M800 0v600" stroke="#1d4e9e" stroke-width="1" opacity=".35"/>
  ${place(120, 312, 'Harlow', true)}${place(650, 288, 'Nether Skerrow', true)}${place(806, 361, 'Gannet')}${place(468, 60, 'Long Wait')}
  <g transform="translate(372 332)"><path d="M0 0q-38-42-38-72a38 38 0 1 1 76 0q0 30-38 72Z" fill="#9a2f2b"/><circle cy="-72" r="14" fill="#f0e9da"/></g>`;

const field = `<path d="M0 0h960v600H0Z" fill="#c3d2df"/><path d="M0 330q240-90 480-40t480-30v340H0Z" fill="#8a9b6e"/><path d="M0 420q260-70 520-20t440-30v230H0Z" fill="#74865a"/>
  <path d="M90 396v-60M84 340h12M250 378v-58M244 324h12M720 372v-58M714 318h12M880 360v-58M874 306h12" stroke="#5b4632" stroke-width="9"/><path d="M-10 352q260-40 500-22t480-36M-10 372q260-40 500-22t480-36" fill="none" stroke="#5b4632" stroke-width="3"/>
  <path d="M150 470V250h12v220Z" fill="#5b4632"/><path d="M96 262h120l22 18-22 18H96ZM214 310H98l-22 18 22 18h116Z" fill="#eef0f2"/>
  <g transform="translate(470 250)"><path d="M30 20q140-30 300 4 34 10 30 70l-10 96h-26l-10-84q-90 24-180 2l-8 92h-28l-10-96q-60-10-74-50Z" fill="#eef0f2"/><path d="M110 10q60-10 84 12-6 50-56 46-40-14-28-58ZM262 16q50 2 74 18 22 30 14 62-50 4-72-24-22-30-16-56Z" fill="#14171c"/><path d="M356 50q26 30 16 96l8 20" fill="none" stroke="#14171c" stroke-width="7" stroke-linecap="round"/><path d="M128 130q10 22 40 16l-4 18h-24Z" fill="#d99a8a"/><path d="M-60 0q-6-54 52-58 62 2 58 62l-16 70q-16 40-42 40t-40-40Z" fill="#eef0f2"/><path d="M-60 0q-6-54 50-58l-6 64q-10 40-32 46Z" fill="#14171c"/><path d="M-58-30q-40-22-56 6 20 24 56 20ZM48-30q40-22 56 6-20 24-56 20Z" fill="#14171c"/><path d="M-48 66q40-18 82 0l-8 30q-34 30-66 0Z" fill="#d99a8a"/><circle cx="-20" cy="84" r="5" fill="#14171c"/><circle cx="8" cy="84" r="5" fill="#14171c"/><circle cx="-32" cy="6" r="8" fill="#eef0f2"/><circle cx="-32" cy="7" r="4.5" fill="#14171c"/><circle cx="22" cy="6" r="6" fill="#14171c"/><path d="M-46-52q-14-24-2-40M34-52q14-24 2-40" fill="none" stroke="#c9b48a" stroke-width="9" stroke-linecap="round"/></g>
  <path d="M60 560l10-30 8 30M330 540l10-34 9 34M640 570l9-30 9 30M860 530l10-32 8 32" fill="none" stroke="#5f7048" stroke-width="5" stroke-linecap="round"/>`;

const css = `
.lost { width: 100%; height: 100vh; }
.lost section { position: relative; height: 100%; overflow: hidden; background: #f0e9da; color: #14171c; }
.lost section > svg { display: block; width: 100%; height: 100%; }
.lost-map::after { position: absolute; inset: 0; background: repeating-linear-gradient(90deg, rgb(20 23 28 / 0.1) 0 1.5px, transparent 0 calc(100% / 6)); content: ''; pointer-events: none; }
.lost h2 { position: absolute; top: 5%; left: max(4%, 20px); margin: 0; font-size: clamp(44px, 10vw, 118px); font-weight: 640; font-stretch: 80%; letter-spacing: -0.05em; line-height: 0.88; }
.lost button { position: absolute; z-index: 1; bottom: 6%; left: max(4%, 20px); height: 48px; padding: 0 24px; border: 0; border-radius: 99px; background: #14171c; color: #eef0f2; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
.lost button:focus-visible { outline: 3px solid #14171c; outline-offset: 3px; }
.lost button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.lost button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .lost button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .lost button {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const [at, setAt] = useState(0);
  return (
    <div className="lost">
      <style>{css}</style>
      <Fold
        {...props}
        at={at}
        pages={[
          <section key="map" className="lost-map" aria-label="A road map">
            <svg viewBox="0 0 960 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: map }} />
            <h2>You are here.</h2>
            <button type="button" onClick={() => setAt(1)}>Fold the map</button>
          </section>,
          <section key="field" aria-label="A field with a cow">
            <svg viewBox="0 0 960 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: field }} />
            <h2>No, you are not.</h2>
            <button type="button" onClick={() => setAt(0)}>Look at the map again</button>
          </section>,
        ]}
      />
    </div>
  );
}
