/**
 * The Parallex wordmark. Every letter is drawn whole on a sheet 126 high, then the word is cut twice, straight across.
 * The three slats that remain are the layers: they travel at their own speeds and only line up when nothing moves.
 */
export const TALL = 126, CUT = 3, SLAT = (TALL - CUT * 2) / 3, GAP = 11, STEM = 40;
type Letter = (w: number) => string;
const slant = 26;
const bowl = (w: number, b: number) => `M0 0H${w - 22}L${w} 22V${b - 22}L${w - 22} ${b}`;
const eye = (w: number) => `M${STEM} 27V57H${w - 40}L${w - 34} 51V33L${w - 40} 27z`;
const LETTERS: Record<string, { w: number; d: Letter }> = {
  P: { w: 100, d: (w) => `${bowl(w, 84)}H${STEM}V${TALL}H0z${eye(w)}` },
  R: { w: 104, d: (w) => `${bowl(w - 4, 82)}L${w} ${TALL}H${w - 44}L${STEM + 6} 84H${STEM}V${TALL}H0z${eye(w - 4)}` },
  A: { w: 114, d: (w) => { const m = w / 2, x = (y: number) => slant * (1 - y / TALL); return `M${slant} 0H${w - slant}L${w} ${TALL}H${w - 39}L${w - 39 - 3.5} 100H${42.5}L39 ${TALL}H0zM${m - 7} 29L${39 + x(74) - 4} 72H${w - 39 - x(74) + 4}L${m + 7} 29z`; } },
  L: { w: 86, d: (w) => `M0 0H${STEM}V86H${w}V${TALL}H0z` },
  E: { w: 90, d: (w) => `M0 0H${w}V34H${STEM}V46H${w - 10}V80H${STEM}V92H${w}V${TALL}H0z` },
  X: { w: 112, d: (w) => `M0 0H44L${w / 2} 25L${w - 44} 0H${w}L${w - 33} ${TALL / 2}L${w} ${TALL}H${w - 44}L${w / 2} ${TALL - 25}L44 ${TALL}H0L33 ${TALL / 2}z` },
};
let serial = 0;
/** One row of letters, stretched to `width` by its L and E, which can take it. Returns the three slats as movable groups. */
function line(text: string, y: number, width?: number) {
  const plain = [...text].reduce((n, c) => n + LETTERS[c]!.w + GAP, -GAP), loose = [...text].filter((c) => c === 'L' || c === 'E').length;
  const more = width && loose ? (width - plain) / loose : 0; let x = 0;
  const d = [...text].map((c) => { const { w, d } = LETTERS[c]!, wide = w + (c === 'L' || c === 'E' ? more : 0), at = x; x += wide + GAP; return `<path transform="translate(${at.toFixed(2)})" fill-rule="evenodd" d="${d(wide)}"/>`; }).join('');
  const id = `slat${serial++}`;
  return { w: x - GAP, svg: [0, 1, 2].map((r) => `<g data-slat="${r}"><clipPath id="${id}-${r}"><rect x="-10" y="${r * (SLAT + CUT)}" width="2000" height="${SLAT}"/></clipPath><g clip-path="url(#${id}-${r})">${d}</g></g>`).map((g) => `<g transform="translate(0 ${y})">${g}</g>`) };
}
/** `only` leaves out slats, so one can pass behind a scene and another in front of it. */
export function wordmark(rows: string[], only: (row: number, slat: number) => boolean = () => true) {
  const width = Math.max(...rows.map((r) => line(r, 0).w)), step = TALL + 13;
  const parts = rows.flatMap((r, n) => line(r, n * step, width).svg.filter((_, s) => only(n, s)));
  return `<svg viewBox="0 0 ${width.toFixed(1)} ${rows.length * step - 13}" ${rows.length < 2 ? 'preserveAspectRatio="none" ' : ''}aria-hidden="true">${parts.join('')}</svg>`;
}
/** The symbol: the X, its slats caught mid-move. Drawn on 32 units so every horizontal edge falls on a pixel at 16 and 32. */
export const SYMBOL = [[[0, 10, 14, 4], [14, 24, 20, 10]], [[8, 24, 24, 8]], [[12, 22, 18, 8], [18, 28, 32, 22]]]
  .map((s, r) => s.map(([a, b, c, d]) => `M${a} ${r * 11}H${b}L${c} ${r * 11 + 10}H${d}z`).join('')).join('');
export const symbol = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${SYMBOL}"/></svg>`;
