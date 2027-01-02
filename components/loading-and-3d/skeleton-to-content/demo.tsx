import { useEffect, useRef, useState } from 'react';
import { SkeletonToContent } from './react.tsx';

const pets = [
  { name: 'Biscuit', kind: 'Dog, mostly', text: 'Found in the van on moving day. He had been in the box marked Books. He likes soup, umbrellas and everybody.', note: 'Answers to any name' },
  { name: 'Admiral', kind: 'Cat', text: 'Does not live here. Comes at six.', note: 'Answers to nobody' },
  { name: 'Mr Henderson', kind: 'Tortoise, 61', text: 'Came with the house. He has seen four owners and did not think much of the third. In October he goes under the shed, and in March somebody has to knock.', note: 'Left in March, back in June' },
];
const portraits = [
  '<path d="M0 0h200v200H0Z" fill="#c9973a"/><path d="M44 200v-60q4-44 56-46 52 2 56 46v60Z" fill="#14171c"/><path d="M48 92q-4-58 52-60 56 2 52 60-4 46-52 48-48-2-52-48Z" fill="#14171c"/><path d="M52 50q-32 14-28 66 24 12 32-12ZM148 50q32 14 28 66-24 12-32-12Z" fill="#2b3038"/><circle cx="82" cy="80" r="6.5" fill="#eef0f2"/><circle cx="118" cy="80" r="6.5" fill="#eef0f2"/><ellipse cx="100" cy="104" rx="13" ry="9" fill="#eef0f2"/><path d="M92 120q8 22 16 0Z" fill="#c23a31"/>',
  '<path d="M0 0h200v200H0Z" fill="#1d4e9e"/><path d="M52 200v-62q6-40 48-42 42 2 48 42v62Z" fill="#9aa3ad"/><path d="M50 88l-2-56 32 22q20-6 40 0l32-22-2 56q-2 42-50 44-48-2-50-44Z" fill="#9aa3ad"/><path d="M58 46v24l14-10ZM142 46v24l-14-10Z" fill="#14171c"/><path d="M72 84q9-7 18 0-9 9-18 0ZM110 84q9-7 18 0-9 9-18 0Z" fill="#e6ddc4"/><path d="M94 100h12l-6 7Z" fill="#14171c"/><path d="M86 112q14-6 28 0M56 98H34M58 106l-22 6M144 98h22M142 106l22 6" fill="none" stroke="#14171c" stroke-width="3" stroke-linecap="round"/>',
  '<path d="M0 0h200v200H0Z" fill="#8a9b6e"/><path d="M20 156q0-82 80-86 80 4 80 86Z" fill="#5f4a2c"/><path d="M58 98l20-16h28l16 16-12 26H70ZM30 142l22-34 14 20-6 28H24ZM142 110l26 32v14h-34l-8-24ZM74 132h32l8 24H66Z" fill="#8a6c3c"/><path d="M40 156h28v22q-14 8-28 0ZM126 156h28v22q-14 8-28 0Z" fill="#a08a58"/><path d="M168 118q30-8 30 18-4 18-26 16Z" fill="#a08a58"/><circle cx="184" cy="130" r="3.5" fill="#14171c"/>',
];

const css = `
.pet { display: grid; align-content: start; width: min(590px, 88vw); min-height: min(440px, 90vh); }
.pet-card { display: grid; grid-template-columns: minmax(110px, 190px) 1fr; gap: clamp(18px, 4vw, 34px); align-items: start; }
.pet-card > svg, .pet-blank { display: block; width: 100%; aspect-ratio: 1; border-radius: 26px; }
.pet h2 { margin: 0 0 4px; font-size: clamp(34px, 7.4vw, 62px); font-weight: 640; font-stretch: 82%; letter-spacing: -0.045em; line-height: 1; }
.pet h3 { margin: 0 0 14px; font-size: 18px; font-weight: 600; }
.pet p { margin: 0 0 14px; font-size: 19px; line-height: 1.42; }
.pet > button { justify-self: start; min-height: 48px; margin-top: 26px; padding: 0 24px; border: 0; border-radius: 99px; background: var(--foreground); color: var(--card); font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
.pet > button:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
@media (max-width: 480px) { .pet-card { grid-template-columns: 1fr; } .pet-card > svg, .pet-blank { width: 150px; } }
.pet > button {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.pet > button:active {
  scale: 0.96;
  transition-duration: 0s;
}
@media (hover: hover) {
  .pet > button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .pet > button {
    transition: none;
  }
}
`;

const Typical = () => (
  <div className="pet-card">
    <div className="pet-blank" data-bone="" />
    <div>
      <h2>Somebody</h2>
      <h3>An animal</h3>
      <p>Two or three lines about where it came from and what it likes, which is most things.</p>
      <p>A short remark</p>
    </div>
  </div>
);

export function Demo(props: object) {
  const [at, setAt] = useState(0);
  const [ready, setReady] = useState(false);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (ready) return;
    wait.current = setTimeout(() => setReady(true), 1100);
    return () => clearTimeout(wait.current);
  }, [ready]);
  const pet = pets[at]!;
  return (
    <div className="pet">
      <style>{css}</style>
      <SkeletonToContent {...props} ready={ready} typical={<Typical />}>
        <div className="pet-card">
          <svg viewBox="0 0 200 200" role="img" aria-label={pet.kind} data-bone="" dangerouslySetInnerHTML={{ __html: portraits[at]! }} />
          <div>
            <h2>{pet.name}</h2>
            <h3>{pet.kind}</h3>
            <p>{pet.text}</p>
            <p>{pet.note}</p>
          </div>
        </div>
      </SkeletonToContent>
      <button
        type="button"
        onClick={() => {
          clearTimeout(wait.current);
          setReady(false);
          setAt((at + 1) % pets.length);
        }}
      >
        Who else lives here?
      </button>
    </div>
  );
}
