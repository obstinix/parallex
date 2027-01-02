import { useState } from 'react';
import { Iris } from './react.tsx';

type Sitter = { x: number; y: number; size: number; face: string; hair: string; coat: string; cut: 'bun' | 'bald' | 'mop' | 'long' | 'cap' };
const sitters: Sitter[] = [
  { x: 250, y: 226, size: 1.06, face: '#c98a5a', hair: '#14171c', coat: '#1d4e9e', cut: 'bald' },
  { x: 410, y: 196, size: 1.02, face: '#8a5233', hair: '#14171c', coat: '#eef0f2', cut: 'bun' },
  { x: 570, y: 208, size: 1.04, face: '#e0b48a', hair: '#9a4f2b', coat: '#6a2c63', cut: 'long' },
  { x: 716, y: 232, size: 1, face: '#c98a5a', hair: '#c3cad1', coat: '#14171c', cut: 'cap' },
  { x: 486, y: 366, size: 0.78, face: '#b9774a', hair: '#14171c', coat: '#9a2f2b', cut: 'mop' },
];

const photos = [
  { number: 14, says: 'Milo blinked.', shut: [4], look: 0, dog: 0 },
  { number: 15, says: 'Everybody else blinked.', shut: [0, 1, 2, 3], look: 0, dog: 0 },
  { number: 16, says: 'Nobody blinked. The dog moved.', shut: [], look: 5, dog: 1 },
];

function sitter({ x, y, size, face, hair, coat, cut }: Sitter, shut: boolean, look: number) {
  const cuts = {
    bun: `<circle cy="-82" r="25" fill="${hair}"/><path d="M-50 4q-10-72 50-74t50 74q-8-38-50-40T-50 4Z" fill="${hair}"/>`,
    bald: `<path d="M-50-4q-8 20-2 30l6-4v-30ZM50-4q8 20 2 30l-6-4v-30Z" fill="${hair}"/><path d="M-26 38q26-14 52 0-10 16-26 8-16 8-26-8Z" fill="${hair}"/>`,
    mop: `<path d="M-52 2q-14-78 52-78T52 2l-14-22-14 14-12-18-14 16-14-16-16 16Z" fill="${hair}"/>`,
    long: `<path d="M-54 74q-10-148 54-148t54 148q-16-8-16-70-14-34-48-38-26 4-34 40 2 56-10 68Z" fill="${hair}"/>`,
    cap: `<path d="M-50-16q4-52 50-52t50 52Z" fill="${coat}"/><path d="M-50-22h112q-2 14-22 12H-50Z" fill="${coat}"/><path d="M-50-10q-6 22 0 36l6-4v-32ZM50-10q6 22 0 36l-6-4v-32Z" fill="${hair}"/>`,
  };
  const eyes = shut ? '<path d="M-27 2q9 8 18 0M9 2q9 8 18 0" fill="none" stroke="#14171c" stroke-width="5" stroke-linecap="round"/>' : `<g fill="#14171c"><circle cx="${-18 + look}" cy="1" r="5.5"/><circle cx="${18 + look}" cy="1" r="5.5"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-92 420V150q0-56 62-64h60q62 8 62 64v270Z" fill="${coat}"/><path d="M-18 40h36v44q-18 18-36 0Z" fill="${face}"/><path d="M-48-14q0-50 48-50t48 50v20Q48 58 0 62-48 58-48 6Z" fill="${face}"/>${cuts[cut]}${eyes}<path d="M-3 8q-6 16 5 16" fill="none" stroke="#14171c" stroke-width="3.5" stroke-linecap="round"/><path d="M-13 ${cut === 'bald' ? 42 : 38}q13 10 26 0" fill="none" stroke="${cut === 'bald' ? face : '#14171c'}" stroke-width="5" stroke-linecap="round"/></g>`;
}

const hound = (moved: number) =>
  moved
    ? '<g transform="translate(300 300)"><path d="M-60 320V120q0-70 76-74 86 2 92 74v200Z" fill="#14171c"/><path d="M-96 24q4-56 64-62 74-2 92 46 6 48-30 66-40 16-94 6-34-18-32-56Z" fill="#14171c"/><path d="M34-30q44 14 40 76-22 20-38-8-10-40-2-68Z" fill="#2b3038"/><ellipse cx="-88" cy="24" rx="15" ry="12" fill="#eef0f2"/><circle cx="-30" cy="6" r="7" fill="#eef0f2"/><path d="M-84 50q24 14 44 2" fill="none" stroke="#eef0f2" stroke-width="5" stroke-linecap="round"/><path d="M-66 54q-4 34 14 32 14-4 10-32Z" fill="#9a2f2b"/></g>'
    : '<g transform="translate(674 448)"><path d="M-50 190V92q0-46 50-46t50 46v98Z" fill="#14171c"/><path d="M-44 24q-4-48 44-50 48 2 44 50-2 40-44 42-42-2-44-42Z" fill="#14171c"/><path d="M-40-12q-26 10-22 54 18 10 26-10ZM40-12q26 10 22 54-18 10-26-10Z" fill="#2b3038"/><circle cx="-15" cy="14" r="5" fill="#eef0f2"/><circle cx="15" cy="14" r="5" fill="#eef0f2"/><ellipse cy="36" rx="10" ry="7" fill="#eef0f2"/></g>';

const family = ({ shut, look, dog }: (typeof photos)[number]) =>
  `<path d="M0 0h960v640H0Z" fill="#c9973a"/><path d="M0 0h110l-34 640H0ZM850 0h110v640h-76Z" fill="#b38330"/>${sitters.map((each, index) => sitter(each, (shut as number[]).includes(index), look)).join('')}${hound(dog)}`;

const css = `
.studio { width: 100%; height: 100vh; }
.print { display: flex; flex-direction: column; box-sizing: border-box; height: 100%; padding: clamp(12px, 2.4vw, 26px) clamp(12px, 2.4vw, 26px) 0; background: #eef0f2; color: #14171c; }
.print > svg { display: block; flex: 1; width: 100%; min-height: 0; }
.print-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 24px; padding: 14px 0 18px; }
.print h2 { display: flex; flex-wrap: wrap; gap: 0 0.5em; margin: 0; font-size: clamp(24px, 4.2vw, 44px); font-weight: 640; font-stretch: 82%; letter-spacing: -0.04em; line-height: 1.05; }
.print h2 span { color: #4c545e; font-variant-numeric: tabular-nums; }
.print button { height: 46px; padding: 0 22px; border: 0; border-radius: 99px; background: #14171c; color: #eef0f2; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
@media (max-width: 600px) { .print { justify-content: center; } .print > svg { flex: none; aspect-ratio: 19 / 14; } .print h2 { font-size: 30px; } }
.print button:focus-visible { outline: 3px solid #1d4e9e; outline-offset: 3px; }
.print button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.print button:active {
  scale: 0.93;
  transition-duration: 0s;
}
@media (hover: hover) {
  .print button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .print button {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const [at, setAt] = useState(0);
  return (
    <div className="studio">
      <style>{css}</style>
      <Iris
        {...props}
        at={at}
        pages={photos.map((photo, index) => (
          <section key={photo.number} className="print" aria-label={`Photo ${photo.number}`}>
            <svg viewBox="100 60 760 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Four grown-ups, a child and a dog, sitting for a photo" dangerouslySetInnerHTML={{ __html: family(photo) }} />
            <div className="print-foot">
              <h2>
                <span>{photo.number}</span> {photo.says}
              </h2>
              <button type="button" onClick={() => setAt((index + 1) % photos.length)}>{index === photos.length - 1 ? 'Start again' : 'One more'}</button>
            </div>
          </section>
        ))}
      />
    </div>
  );
}
