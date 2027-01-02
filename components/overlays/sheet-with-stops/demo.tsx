import { useEffect, useRef, useState } from 'react';
import { SheetWithStops } from './react.tsx';

function island(x: number, y: number, size: number, seed: number, rings = 3) {
  const edge = (angle: number) => 1 + 0.2 * Math.sin(angle * 2 + seed) + 0.11 * Math.sin(angle * 3 + seed * 2.3) + 0.05 * Math.sin(angle * 7 + seed * 5);
  return Array.from({ length: rings }, (_, ring) => {
    const shrink = (1 - ring / rings) ** 1.15;
    const points = Array.from({ length: 64 }, (_, i) => {
      const angle = (i / 64) * 2 * Math.PI;
      const far = size * shrink * edge(angle + ring * 0.12);
      return `${(x + Math.cos(angle) * far * 1.25 + ring * 3).toFixed(1)} ${(y + Math.sin(angle) * far).toFixed(1)}`;
    });
    return `<path d="M${points.join('L')}Z" class="${ring ? 'rise' : 'land'}"/>`;
  }).join('');
}

const places = [
  { name: 'Skerrow', x: 190, y: 148, size: 46, seed: 1, way: 'M402 318C380 240 300 206 236 174' },
  { name: 'Ormsay', x: 590, y: 138, size: 70, seed: 3, way: 'M418 310C436 256 480 222 526 186' },
  { name: 'Tern Rock', x: 372, y: 104, size: 17, seed: 5, way: 'M410 312C404 250 384 190 377 126' },
  { name: 'Corran', x: 92, y: 276, size: 40, seed: 2, way: 'M396 330C310 336 220 328 144 290' },
];

const sailings: [string, string, string][] = [
  ['10:20', 'Skerrow', '18 min, berth 2'],
  ['10:35', 'Ormsay', '40 min, berth 1'],
  ['10:40', 'Skerrow', '18 min, berth 2'],
  ['11:05', 'Corran', '25 min, berth 4'],
  ['11:20', 'Skerrow', '18 min, berth 2'],
  ['12:00', 'Tern Rock', '30 min, bring a coat'],
  ['12:10', 'Ormsay', '40 min, berth 1'],
  ['12:40', 'Corran', '25 min, berth 4'],
  ['13:00', 'Skerrow', '18 min, berth 2'],
];

const shore = 'M-200 420C-60 400 60 388 160 392C250 396 300 372 352 352C372 344 380 330 400 326L426 322C450 326 452 348 476 356C540 378 640 352 760 372C840 386 900 372 1000 380V900H-200Z';
const harbour = `<path d="${shore}" class="land"/>${places.map(({ x, y, size, seed }) => island(x, y, size, seed, size > 30 ? 4 : 2)).join('')}${places
  .map(({ name, x, y, size, way }) => `<g data-place="${name}"><path d="${way}" class="way"/><circle r="5" cx="${way.split(' ').at(-2)}" cy="${way.split(' ').at(-1)}" class="berth"/><text x="${x}" y="${y - size * 1.2 - 14}">${name}</text></g>`)
  .join('')}<text x="426" y="396">Harlow Point</text>`;

const css = `
.harbour { position: relative; width: 100%; height: 100vh; overflow: hidden; }
.harbour > svg { position: absolute; top: calc((100% - min(var(--cover, 26%), 56%)) * 0.5); left: 50%; width: max(600px, 100%); height: auto; translate: -50% -48%; overflow: visible; }
.harbour .land { fill: var(--card); stroke: var(--slate); stroke-width: 1.6; }
.harbour .rise { fill: none; stroke: var(--border); stroke-width: 1.4; }
.harbour .way { fill: none; stroke: var(--slate); stroke-width: 2; stroke-dasharray: 2 7; stroke-linecap: round; }
.harbour .berth { fill: var(--slate); }
.harbour text { fill: var(--foreground); font-size: 15px; font-weight: 550; text-anchor: middle; }
.harbour g[data-on] .way { stroke: var(--peacock); stroke-width: 4; stroke-dasharray: none; }
.harbour g[data-on] .berth { fill: var(--peacock); }
.harbour .stops { max-width: 480px; margin-inline: auto; box-shadow: 0 0 0 1.5px var(--border); }
.harbour h2 { margin: 0; padding: 0 24px 14px; font-size: 27px; font-weight: 600; font-stretch: 86%; letter-spacing: -0.035em; line-height: 1.1; }
.harbour ul { margin: 0; padding: 0 12px 24px; list-style: none; }
.harbour li button { display: grid; grid-template-columns: 62px 1fr auto; align-items: center; width: 100%; min-height: 52px; padding: 0 12px; border: 0; border-radius: 12px; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.harbour li b { font-weight: 600; }
.harbour li time { font-variant-numeric: tabular-nums; }
.harbour li button[aria-pressed='true'] { background: var(--foreground); color: var(--card); }
.harbour li button:focus-visible { outline: 2px solid var(--ring); outline-offset: -2px; }
`;

export function Demo(props: object) {
  const map = useRef<SVGSVGElement>(null);
  const [chosen, setChosen] = useState(0);
  const place = sailings[chosen]![1];
  useEffect(() => {
    for (const group of map.current!.querySelectorAll<SVGGElement>('[data-place]')) group.toggleAttribute('data-on', group.dataset.place === place);
  }, [place]);
  return (
    <div className="harbour">
      <style>{css}</style>
      <svg ref={map} viewBox="0 0 760 440" role="img" aria-label={`Map of the ferry routes from Harlow Point. The route to ${place} is marked.`} dangerouslySetInnerHTML={{ __html: harbour }} />
      <SheetWithStops label="Next ferries" {...props} head={<h2>Next ferries</h2>}>
        <ul>
          {sailings.map(([time, to, rest], index) => (
            <li key={time}>
              <button type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>
                <time>{time}</time>
                <b>{to}</b>
                <span>{rest}</span>
              </button>
            </li>
          ))}
        </ul>
      </SheetWithStops>
    </div>
  );
}
