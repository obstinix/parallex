import type { CSSProperties } from 'react';
import { ExpandingCard } from './react.tsx';

const points: [number, number][] = [[0, 18], [1.5, 110], [3, 120], [6.5, 573], [7.6, 600], [10.5, 1040], [11.6, 1140], [12.3, 1140]];
const across = (hours: number) => (hours / 24) * 1000;
const down = (heat: number) => 400 - (heat / 1200) * 400;
const now = 12.1;

function heatAt(hours: number) {
  if (hours > 12.3) return 20 + 1120 * Math.exp((12.3 - hours) / 4.4);
  const next = Math.max(1, points.findIndex(([at]) => at >= hours));
  const [[a, from], [b, to]] = [points[next - 1]!, points[next]!];
  return from + ((to - from) * (hours - a)) / (b - a);
}

const trace = (from: number, to: number) =>
  Array.from({ length: 121 }, (_, i) => {
    const hours = from + ((to - from) * i) / 120;
    return `${i ? 'L' : 'M'}${across(hours).toFixed(1)} ${down(heatAt(hours)).toFixed(1)}`;
  }).join('');

const drop = (hours: number) => `M${across(hours)} ${down(heatAt(hours)).toFixed(1)}V400`;

const stages: [string, string, number][] = [
  ['Drying', '120°, until nothing steams', 2],
  ['Quartz turns', '573°, taken slowly', 6.5],
  ['Top heat', '1,140°, held 40 minutes', 12],
  ['Cooling', '12 hours, door shut', 18],
];

const css = `
.kiln { width: min(820px, 100vw); height: min(520px, 100vh); }
.kiln-name { position: absolute; top: 18px; left: 22px; font-size: 16px; font-weight: 600; }
.kiln-heat { position: absolute; top: 40px; left: 20px; font-size: calc(54px + var(--share) * 44px); font-weight: 620; font-stretch: 84%; letter-spacing: -0.045em; line-height: 1; }
.kiln-curve { position: absolute; inset: auto 0 calc(var(--share) * 92px); height: calc(38% + var(--share) * 8%); }
.kiln-curve svg { display: block; width: 100%; height: 100%; overflow: visible; }
.kiln-curve path { fill: none; stroke: currentColor; stroke-width: 2.5; vector-effect: non-scaling-stroke; }
.kiln-curve .to-come { stroke: var(--border); }
.kiln-curve i { position: absolute; top: ${(down(heatAt(now)) / 400) * 100}%; left: ${(now / 24) * 100}%; width: 12px; height: 12px; border-radius: 50%; background: var(--bronze); translate: -50% -50%; }
.kiln-load { position: absolute; top: 52px; right: 64px; margin: 0; max-width: 20ch; font-size: 16px; line-height: 1.4; }
.kiln-stages { position: absolute; inset: auto 0 0; height: 84px; margin: 0; padding: 0; list-style: none; font-size: 15px; line-height: 1.35; }
.kiln-stages li { position: absolute; left: var(--at); max-width: 15ch; }
.kiln-stages b { display: block; font-weight: 600; }
.kiln-curve .drops { stroke: var(--border); opacity: calc(var(--share) * 2.6 - 1.6); }
@media (max-width: 640px) {
  .kiln-heat { font-size: calc(54px + var(--share) * 22px); }
  .kiln-load { top: 120px; right: auto; left: 22px; max-width: none; }
  .kiln-curve { bottom: calc(var(--share) * 150px); height: calc(38% - var(--share) * 15%); }
  .kiln-curve .drops { display: none; }
  .kiln-stages { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; height: 138px; padding-inline: 22px; }
  .kiln-stages li { position: static; }
}
`;

export const Demo = (props: object) => (
  <div className="kiln">
    <style>{css}</style>
    <ExpandingCard
      label="Kiln 2"
      {...props}
      more={
        <>
          <p className="kiln-load">38 bowls and 4 lids. The door opens Thursday at 06:40.</p>
          <ul className="kiln-stages">
            {stages.map(([name, text, hours]) => (
              <li key={name} style={{ '--at': `${(hours / 24) * 100}%` } as CSSProperties}>
                <b>{name}</b>
                {text}
              </li>
            ))}
          </ul>
        </>
      }
    >
      <span className="kiln-name">Kiln 2</span>
      <span className="kiln-heat">1,140°</span>
      <div className="kiln-curve" aria-hidden="true">
        <svg viewBox="0 0 1000 400" preserveAspectRatio="none">
          <path d={stages.map(([, , hours]) => drop(hours)).join('')} className="drops" />
          <path d={trace(now, 24)} className="to-come" />
          <path d={trace(0, now)} />
        </svg>
        <i />
      </div>
    </ExpandingCard>
  </div>
);
