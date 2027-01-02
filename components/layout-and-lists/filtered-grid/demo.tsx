import { useState } from 'react';
import { FilteredGrid } from './react.tsx';

type Mushroom = [id: string, kind: 'food' | 'once' | 'unsure', cap: string, stem: string, shape: string, extra: string];
const kinds: [string, string][] = [
  ['', 'All of them'],
  ['food', 'Edible'],
  ['once', 'Edible once'],
  ['unsure', 'Ask Piet'],
];
const mushrooms: Mushroom[] = [
  ['Penny bun', 'food', 'M14 66Q16 22 60 22T106 66Q60 76 14 66Z', 'M44 68h32q14 30 4 52H40q-10-22 4-52Z', '#9a5a2e', ''],
  ['Red liar', 'once', 'M10 62Q20 18 60 18T110 62Q60 76 10 62Z', 'M50 66h20l5 54H45Z', '#b5302a', '<path d="M30 46a7 6 0 1 1 1 0ZM56 34a8 7 0 1 1 1 0ZM84 50a8 6 0 1 1 1 0ZM60 58a5 4 0 1 1 1 0ZM38 32a4 4 0 1 1 1 0Z" fill="#eef0f2"/><path d="M42 82q18 10 36 0l2 10q-20 8-40 0Z" fill="#c4b18c"/>'],
  ['Parson', 'unsure', 'M34 72Q28 16 60 10 92 16 86 72Q60 80 34 72Z', 'M53 72h14l3 48H50Z', '#4c545e', '<path d="M46 74q2-30 10-44M74 74q-2-30-10-44" fill="none" stroke="#14171c" stroke-width="3"/>'],
  ['Egg cup', 'food', 'M16 30q44 18 88 0-4 38-34 46H50Q20 68 16 30Z', 'M50 72h20l6 48H44Z', '#d99a3a', '<path d="M30 46l20 28M46 50l8 26M74 50l-8 26M90 46L70 74" stroke="#a86e1c" stroke-width="3"/>'],
  ['Aunt', 'once', 'M8 58Q40 20 60 30 84 18 112 58 60 70 8 58Z', 'M52 62h16l3 58H49Z', '#c9d0b4', '<path d="M42 78h36l-5 12H47Z" fill="#c4b18c"/><path d="M38 120q22-20 44 0Z" fill="#c4b18c"/>'],
  ['Old boot', 'food', 'M20 70Q12 44 30 34 34 14 60 20 90 10 94 36 110 48 98 70 60 82 20 70Z', 'M46 72h28l4 48H42Z', '#6f4a35', ''],
  ['Ladder', 'unsure', 'M30 30Q60 4 90 30L86 40H34Z', 'M56 38h8l4 82H52Z', '#1d4e9e', '<path d="M34 52q26-20 52 0l-4 9H38ZM30 76q30-22 60 0l-4 10H34Z" fill="#1d4e9e"/>'],
  ['Sunday', 'food', 'M12 64Q14 30 60 28T108 64Q60 70 12 64Z', 'M49 64h22l3 56H46Z', '#e6d3b0', '<path d="M22 62q38 8 76 0l-4 7q-34 6-68 0Z" fill="#c98a7a"/>'],
  ['Widow', 'once', 'M26 74Q24 20 60 12 96 20 94 74 60 84 26 74Z', 'M52 74h16l2 46H50Z', '#523a52', '<path d="M32 76q28 10 56 0" fill="none" stroke="#c9973a" stroke-width="4"/>'],
  ['Cloud', 'food', 'M18 82Q6 62 22 50 22 26 46 28 62 10 80 28 104 28 102 54 114 72 98 84 58 96 18 82Z', 'M44 84h32l2 36H42Z', '#d08f86', ''],
  ['Nine o’clock', 'unsure', 'M14 62Q16 16 60 14T106 62Q60 72 14 62Z', 'M55 60h10l3 60H52Z', '#6a2c63', '<path d="M60 42H45M60 42V26" stroke="#eef0f2" stroke-width="4" stroke-linecap="round"/>'],
  ['Bailiff', 'once', 'M10 66Q24 34 60 40 96 34 110 66 60 84 10 66Z', 'M48 70h24l8 50H40Z', '#9a4f2b', '<path d="M34 58l6-10 6 10ZM56 54l6-10 6 10ZM78 58l6-10 6 10Z" fill="#14171c"/>'],
];
const growing = ([, , cap, stem, paint, extra]: Mushroom) => `<path d="${stem}" fill="#e6d8bd"/><path d="${cap}" fill="${paint}"/>${extra}<path d="M6 120q14-12 20 0 8-16 16 0 10-10 18 0 8-14 18 0 10-12 18 0 8-10 18 0v8H6Z" fill="var(--foreground, #14171c)"/>`;

const css = `
.forage { box-sizing: border-box; display: grid; align-content: start; gap: 22px; width: min(980px, 100vw); min-height: 100vh; padding: clamp(18px, 4vh, 40px) 20px; }
.forage fieldset { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; border: 0; }
.forage label { position: relative; padding: 11px 18px 12px; border-radius: 99px; background: var(--card); font-size: 16px; font-weight: 560; line-height: 1.3; cursor: pointer; }
.forage input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.forage label:has(:checked) { background: var(--foreground); color: var(--card); }
.forage label:has(:focus-visible) { outline: 2px solid var(--ring); outline-offset: 2px; }
.shroom { margin: 0; text-align: center; }
.shroom svg { display: block; width: 78%; margin: 0 auto; }
.shroom span { display: block; padding-top: 5px; font-size: 15px; }
.forage label {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .forage label:hover {
    scale: 1.04;
  }
}
.forage label:active {
  scale: 0.94;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .forage label {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const [only, setOnly] = useState('');
  return (
    <div className="forage">
      <style>{css}</style>
      <fieldset aria-label="Show">
        {kinds.map(([kind, name]) => (
          <label key={kind}>
            <input type="radio" name="kind" value={kind} checked={only === kind} onChange={() => setOnly(kind)} />
            {name}
          </label>
        ))}
      </fieldset>
      <FilteredGrid
        label="Mushrooms"
        {...props}
        only={only || null}
        items={mushrooms.map((each) => ({
          id: each[0],
          kind: each[1],
          body: (
            <p className="shroom">
              <svg viewBox="0 0 120 128" aria-hidden="true" dangerouslySetInnerHTML={{ __html: growing(each) }} />
              <span>{each[0]}</span>
            </p>
          ),
        }))}
      />
    </div>
  );
}
