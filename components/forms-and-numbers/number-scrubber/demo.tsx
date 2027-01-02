import { useRef, useState } from 'react';
import { NumberScrubber } from './react.tsx';

const minutes = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;
const verdict = (seconds: number) =>
  seconds < 150 ? 'That is a raw egg, and it is warm.' : seconds < 270 ? 'Drink it.' : seconds < 375 ? 'Soft. Toast ready?' : seconds < 465 ? 'Ines says this is the only correct egg.' : seconds < 600 ? 'For a picnic.' : seconds < 780 ? 'Bounces.' : 'Somebody has forgotten the egg.';
function egg(seconds: number) {
  const set = Math.min(1, Math.max(0, (seconds - 100) / 260));
  const firm = Math.min(1, Math.max(0, (seconds - 250) / 330));
  const grey = Math.min(1, Math.max(0, (seconds - 600) / 260));
  const white = `color-mix(in oklab, #fdfcf7 ${(set * 100).toFixed(1)}%, #dfe3d2)`;
  const yolk = `color-mix(in oklab, #f4d376 ${(firm * 100).toFixed(1)}%, #e8811f)`;
  const wobble = (1 - firm) * 9;
  const runny = Math.max(0, 0.5 - firm) * 2;
  return `<path d="M150 14c62 0 108 98 108 172a108 104 0 0 1-216 0C42 112 88 14 150 14Z" fill="#c98a5a"/>
    <path d="M150 27c54 0 96 90 96 159a96 92 0 0 1-192 0c0-69 42-159 96-159Z" fill="${white}"/>
    <path d="M150 ${128 - wobble}c36 0 58 26 58 ${58 + wobble}s-24 56-58 56-58-24-58-${56 + wobble * 0.4}S114 ${128 - wobble} 150 ${128 - wobble}Z" fill="color-mix(in oklab, #7d8a5a ${(grey * 100).toFixed(1)}%, ${yolk})"/>
    <circle cx="150" cy="186" r="${(52 - grey * 5).toFixed(1)}" fill="${yolk}"/>
    <path d="M${150 - 34 * runny} 224q${34 * runny} ${46 * runny} ${68 * runny} 0Z" fill="#e8811f" opacity="${runny.toFixed(2)}"/>
    <ellipse cx="${(132 - runny * 4).toFixed(1)}" cy="168" rx="${(13 + runny * 4).toFixed(1)}" ry="9" transform="rotate(-28 132 168)" fill="#fff" opacity="${(0.75 * (1 - firm) + 0.06).toFixed(2)}"/>`;
}

const css = `
.eggs { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: clamp(18px, 5vw, 56px); width: min(700px, 90vw); }
.eggs > svg { display: block; width: clamp(130px, 30vw, 250px); }
.eggs .scrubber-number, .eggs .scrubber input { font-size: clamp(62px, 15vw, 128px); font-weight: 640; font-stretch: 80%; letter-spacing: -0.05em; line-height: 1.02; }
.eggs p { min-height: 2.6em; margin: 18px 0 0; font-size: 19px; line-height: 1.3; text-align: center; text-wrap: balance; }
@media (max-width: 480px) { .eggs { grid-template-columns: 1fr; justify-items: center; } .eggs > svg { width: min(170px, 30vh); } .eggs-side { width: 100%; } }
`;

export function Demo(props: object) {
  const pan = useRef<SVGSVGElement>(null);
  const [time, setTime] = useState(390);
  return (
    <div className="eggs">
      <style>{css}</style>
      <svg ref={pan} viewBox="38 8 224 288" role="img" aria-label="Half an egg" />
      <div className="eggs-side">
        <NumberScrubber label="Time for the egg" step={5} {...props} min={60} max={900} value={time} onChange={setTime} onMove={(place) => (pan.current!.innerHTML = egg(place))} say={minutes} />
        <p>{verdict(time)}</p>
      </div>
    </div>
  );
}
