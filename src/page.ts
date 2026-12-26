/** The page in the opening. The scene and the copied file are both laid out from this one table. */
import { tokens, withValues, type Component, type Look, type Values } from './core.ts';

type Spot = [x: number, y: number, zoom?: number];
export interface Piece { id: string; wide: [from: Spot, to: Spot]; tall: [from: Spot, to: Spot]; solid?: boolean; white?: boolean; sheet?: boolean }
export const WIDE = [1120, 700] as const, NARROW = [460, 640] as const;
/** Bottom to top. */
export const LAYERS: { name: string; pieces: Piece[] }[] = [
  { name: 'Background', pieces: [{ id: 'paper-relief', wide: [[0, 0], [0, 0]], tall: [[0, 0], [0, 0]], sheet: true }] },
  { name: 'Cards', pieces: [
    { id: 'tilt-card', wide: [[752, 220], [48, 48]], tall: [[222, 128, .7], [24, 24, .7]], solid: true },
    { id: 'event-ticket', wide: [[48, 418], [576, 392]], tall: [[22, 416, .8], [22, 412, .8]], solid: true, white: true }] },
  { name: 'Type', pieces: [{ id: 'weight-wave', wide: [[44, 48], [404, 70]], tall: [[20, 30], [22, 332]] }] },
  { name: 'Buttons', pieces: [
    { id: 'magnetic-button', wide: [[582, 404], [382, 190]], tall: [[42, 128, .78], [272, 44, .78]] },
    { id: 'number-stepper', wide: [[48, 336], [840, 268]], tall: [[30, 316, .8], [272, 236, .8]] }] },
  { name: 'Motion', pieces: [{ id: 'endless-band', wide: [[0, 610], [0, 610]], tall: [[0, 572], [0, 572]] }] },
];
export const NIGHT: Look = { palette: 'Key', dark: true, type: 'Anybody and Schibsted', corners: 'Square', motion: 'Normal' };

/** Styles the page adds around the components. The same rules shape the layers in the scene. */
export const FRAME = `.px-weight-wave { font-size: 126px; font-stretch: 150%; letter-spacing: -.04em; text-align: left; white-space: nowrap; }
.px-tilt-card h3 { font-stretch: 130%; }
.px-event-ticket { width: 520px; }
.px-endless-band { margin: 0; }
.px-paper-relief { min-height: 100%; height: 100%; }`;

/** The finished page as one file that runs by itself. */
export function composed(get: (id: string) => Component, values: Record<string, Values>): string {
  const all = LAYERS.flatMap((l) => l.pieces).map((p) => ({ p, c: withValues(get(p.id), values[p.id] ?? {}) }));
  const place = (at: Spot) => `left: ${at[0]}px; top: ${at[1]}px;${at[2] ? ` zoom: ${at[2]};` : ''}`;
  const zoomed = (at: Spot): Spot => at[2] ? [Math.round(at[0] / at[2]), Math.round(at[1] / at[2]), at[2]] : at;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lean closer</title>
<style>
:root {
  color-scheme: dark;
${tokens(NIGHT)}
}
*, ::before, ::after { box-sizing: border-box; }
body { display: grid; place-items: center; min-height: 100vh; margin: 0; background: var(--bg); color: var(--text); font: 16px/1.5 var(--body); }
main { position: relative; width: ${WIDE[0]}px; height: ${WIDE[1]}px; overflow: hidden; }
.piece { position: absolute; }
${all.map(({ p }) => p.sheet ? `.at-${p.id} { inset: 0; }` : `.at-${p.id} { ${place(zoomed(p.wide[1]))}${p.id === 'endless-band' ? ' width: 100%;' : ''} }`).join('\n')}
.at-event-ticket { --accent: #fff; --on-accent: #000; }

${all.map(({ c }) => c.css).join('\n\n')}

${FRAME}
.px-weight-wave { font-size: 76px; }
@media (max-width: 1159px) {
  main { width: ${NARROW[0]}px; height: ${NARROW[1]}px; zoom: min(1, calc(100vw / ${NARROW[0]}px)); }
${all.filter(({ p }) => !p.sheet).map(({ p }) => `  .at-${p.id} { ${place(zoomed(p.tall[1]))} }`).join('\n')}
  .px-weight-wave { font-size: 52px; }
  .px-endless-band { font-size: 38px; }
}
</style>
</head>
<body>
<main>
${all.map(({ p, c }) => `<div class="piece at-${p.id}">${c.html}</div>`).join('\n')}
</main>
<script>
${all.filter(({ c }) => c.js).map(({ c }) => c.js).join('\n')}
</script>
</body>
</html>
`;
}
