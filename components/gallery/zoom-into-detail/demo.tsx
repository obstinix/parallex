import { ZoomIntoDetail } from './react.tsx';

const spots = [
  { name: 'Winding wheel', x: 372, y: 214, width: 250 },
  { name: 'Balance', x: 420, y: 400, width: 130 },
  { name: 'What the repairer scratched', x: 568, y: 461.5, width: 36 },
];

const turnOf = 2 * Math.PI;
const ring = (x: number, y: number, r: number, angle: number) => `${(x + Math.cos(angle) * r).toFixed(1)} ${(y + Math.sin(angle) * r).toFixed(1)}`;

function gear(x: number, y: number, r: number, teeth: number, depth: number, spokes: number, kind = 'ink') {
  const points = Array.from({ length: teeth * 4 }, (_, i) => {
    const share = [0, 0.28, 0.55, 0.78][i % 4]!;
    return ring(x, y, i % 4 === 1 || i % 4 === 2 ? r : r - depth, ((Math.floor(i / 4) + share) / teeth) * turnOf);
  });
  const outer = r - depth - 5;
  const inner = r * 0.14 + 4;
  const holes = Array.from({ length: spokes }, (_, i) => {
    const from = ((i + 0.1) / spokes) * turnOf;
    const to = ((i + 0.9) / spokes) * turnOf;
    return `M${ring(x, y, outer, from)}A${outer} ${outer} 0 0 1 ${ring(x, y, outer, to)}L${ring(x, y, inner, to)}A${inner} ${inner} 0 0 0 ${ring(x, y, inner, from)}Z`;
  });
  return `<path d="M${points.join('L')}Z${holes.join('')}" class="${kind}" fill-rule="evenodd"/>`;
}

const screw = (x: number, y: number, r: number, angle: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" class="plate"/><path d="M${ring(x, y, r * 0.8, angle)}L${ring(x, y, -r * 0.8, angle)}" class="line" stroke-width="${r * 0.3}"/>`;

const jewel = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" class="plate"/><circle cx="${x}" cy="${y}" r="${r * 0.42}" class="ink"/>`;

const ticks = Array.from({ length: 60 }, (_, i) => `M${ring(450, 300, i % 5 ? 207 : 200, (i / 60) * turnOf)}L${ring(450, 300, 212, (i / 60) * turnOf)}`);
const spring = Array.from({ length: 430 }, (_, i) => ring(420, 400, 5 + (i / 430) * 38, (i / 50) * turnOf));
const weights = Array.from({ length: 12 }, (_, i) => `M${ring(420, 400, 73, ((i + 0.5) / 12) * turnOf)}L${ring(420, 400, 81, ((i + 0.5) / 12) * turnOf)}`);
const bridge = 'M520 404c26-20 84-30 118-22 14 34-16 82-58 104-36 12-66-2-72-26-4-20-2-42 12-56Z';

const movement = [
  '<path d="M424 18h52v36h-52ZM440 54h20v16h-20Z" class="ink"/><path d="M432 22v28M440 22v28M448 22v28M456 22v28M464 22v28M471 22v28" class="cut" stroke-width="1.6"/>',
  '<circle cx="450" cy="300" r="236" class="ink"/><circle cx="450" cy="300" r="222" class="paper"/>',
  `<path d="${ticks.join('')}" class="line" stroke-width="1.4"/>`,
  gear(372, 214, 86, 48, 7, 5) + screw(372, 214, 12, 0.6),
  gear(512, 176, 46, 30, 6, 4) + screw(512, 176, 8, 2.1),
  gear(450, 112, 20, 16, 4, 3) + screw(450, 112, 4, 1),
  gear(560, 268, 58, 54, 4, 5, 'mid') + jewel(560, 268, 5),
  gear(470, 286, 40, 42, 4, 4, 'mid') + jewel(470, 286, 4.5),
  gear(566, 352, 28, 15, 7, 3) + jewel(566, 352, 3.5),
  '<circle cx="420" cy="400" r="70" class="line" stroke-width="8"/><path d="M350 400h140" class="line" stroke-width="7"/>',
  `<path d="${weights.join('')}" class="line" stroke-width="7"/><path d="M${spring.join('L')}" class="line" stroke-width="1.1"/>`,
  `<circle cx="420" cy="400" r="8" class="ink"/>${jewel(420, 400, 3.5)}`,
  `<path d="${bridge}" class="plate"/><path d="${bridge}" class="line" stroke-width="1.6"/>${screw(618, 398, 8, 0.9)}${screw(528, 468, 8, 2.4)}`,
  '<path d="M290 300c-22 60 4 120 46 148" class="line" stroke-width="4" stroke-linecap="round"/>',
  screw(290, 298, 7, 1.4) + screw(330, 330, 7, 0.3) + screw(498, 486, 6, 1.2),
  '<text x="572" y="428" font-size="13">Marrow &amp; Pike</text><text x="571" y="443" font-size="8.5">No. 4182</text>',
  '<g transform="rotate(-7 568 462)"><text x="568" y="461" font-size="2.2">cleaned E.V. 3 Nov 1934</text><text x="568" y="464" font-size="1.8">loses 4 min a day. so do I</text></g>',
].join('');

const css = `
.watch { width: min(880px, 92vw, 128vh); }
.watch .ink { fill: var(--foreground); }
.watch .mid { fill: var(--slate); }
.watch .paper { fill: var(--background); }
.watch .plate { fill: var(--card); }
.watch .line { fill: none; stroke: var(--foreground); }
.watch .cut { fill: none; stroke: var(--background); }
.watch text { fill: var(--foreground); font-family: 'Mona Sans', system-ui, sans-serif; font-weight: 500; text-anchor: middle; }
`;

export const Demo = (props: object) => (
  <div className="watch">
    <style>{css}</style>
    <ZoomIntoDetail label="The movement of a pocket watch" width={900} height={560} spots={spots} {...props}>
      <g dangerouslySetInnerHTML={{ __html: movement }} />
    </ZoomIntoDetail>
  </div>
);
