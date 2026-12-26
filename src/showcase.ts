/** The page in the Studio. It is put together from the library, and only its variables change. */
import { page, tokens, type Component, type Look } from './core.ts';

const PIECES = [['responsive-bar', 12], ['closing-call', 12], ['event-ticket', 7], ['number-stepper', 5], ['swatch-product', 4], ['ranked-bars', 8], ['person-card', 5], ['arc-gauge', 3], ['donation-picker', 4], ['stacked-cubes', 5], ['faq-search', 7], ['newsletter-close', 12]] as const;
/** The other pages. They are plain grids, so a look can be judged on tables, prices and fields too. */
const PAGES: Record<string, { title: string; pieces: readonly (readonly [string, number])[] }> = {
  Website: { title: '', pieces: PIECES },
  Dashboard: { title: 'Harbour office', pieces: [['metric-with-context', 4], ['arc-gauge', 4], ['person-card', 4], ['line-chart', 7], ['ranked-bars', 5], ['data-table', 7], ['activity-feed', 5], ['year-heatmap', 12]] },
  Shop: { title: 'Things for the crossing', pieces: [['swatch-product', 4], ['price-range', 4], ['itemised-receipt', 4], ['event-ticket', 7], ['number-stepper', 5], ['plan-columns', 12], ['half-star-rating', 6], ['donation-picker', 6]] },
  Forms: { title: 'Join the crew', pieces: [['sign-in', 4], ['password-coach', 4], ['one-time-code', 4], ['stay-dates', 5], ['file-drop', 7], ['tag-field', 6], ['segmented-choice', 6]] },
};
export const SCENES = Object.keys(PAGES);
export const shown = (scene: string) => PAGES[scene]!.pieces.map(([id]) => id);

const grid = (title: string) => `
.show{max-width:1500px;margin:auto;padding:40px 36px 60px}.show>h1{grid-column:1/-1;margin:0 0 8px;font:800 clamp(34px,5vw,68px)/1 var(--display);letter-spacing:-.03em;color:var(--text)}
.show>div{grid-column:span var(--c);display:grid;align-content:start;justify-items:stretch;min-width:0}
.show>div>*{width:100%;max-width:none;margin:0}.show .px-number-stepper,.show .px-segmented-choice,.show .px-half-star-rating{width:auto;justify-self:start;align-self:center}
@media (max-width:900px){.show{gap:22px;padding:24px 16px}.show>div{grid-column:1/-1}}
*,::before,::after{transition:background-color .5s,color .35s,border-color .5s,fill .5s,stroke .5s,border-radius .4s}
@media (prefers-reduced-motion:reduce){*,::before,::after{transition:none!important}}
/* ${title} */`;
function plainPage(get: (id: string) => Component, look: Look, scene: string): string {
  const { title, pieces } = PAGES[scene]!, all = pieces.map(([id, cols]) => ({ c: get(id), cols }));
  return page({ ...all[0]!.c, id: 'show', name: title, layout: 'fill', css: `${all.map(({ c }) => c.css).join('\n')}\n.show{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:28px}${grid(title)}`, html: `<main class="show"><h1>${title}</h1>${all.map(({ c, cols }) => `<div style="--c:${cols}">${c.html}</div>`).join('')}</main>`, js: all.map(({ c }) => c.js).filter(Boolean).join('\n') }, look);
}

export function showcase(get: (id: string) => Component, look: Look, scene = 'Website'): string {
  if (scene !== 'Website') return plainPage(get, look, scene);
  const all = PIECES.map(([id, cols]) => ({ c: get(id), cols }));
  const css = `${all.map(({ c }) => c.css).join('\n')}
.show{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:28px;padding-bottom:0}
.show>div{grid-column:span var(--c);display:grid;align-content:center;justify-items:center;min-width:0}
.show>.wide{display:block;justify-items:stretch}
.show .px-closing-call{padding-top:90px;margin-top:-28px;clip-path:none;animation:none;padding-bottom:56px}
@media (min-width:901px){.show .px-closing-call{grid-template-columns:1fr 1.15fr;gap:20px 40px;padding-top:70px;align-items:center}.show .px-closing-call .crew{grid-column:2;grid-row:1/3}.show .px-closing-call h2{font-size:clamp(44px,5.6vw,84px);align-self:end}.show .px-closing-call>div{align-self:start}}
.show .px-event-ticket,.show .px-ranked-bars,.show .px-faq-search,.show .px-person-card,.show .px-donation-picker,.show .px-swatch-product{width:100%}
.show .px-stacked-cubes{width:100%;min-height:100%;height:100%}
.show .fill{align-content:stretch}
.show .px-faq-search{padding:0;min-height:560px}
@media (max-width:900px){.show{gap:22px}.show>div{grid-column:1/-1;padding:0 16px}.show>.wide{padding:0}.show .fill{height:260px}}
*,::before,::after{transition:background-color .5s,color .35s,border-color .5s,fill .5s,stroke .5s,border-radius .4s}
@media (prefers-reduced-motion:reduce){*,::before,::after{transition:none!important}}
@media (min-width:901px){.show>div:not(.wide):nth-child(3),.show>div:nth-child(5),.show>div:nth-child(7),.show>div:nth-child(10){padding-left:28px}.show>div:nth-child(4),.show>div:nth-child(6),.show>div:nth-child(9),.show>div:nth-child(11){padding-right:28px}}`;
  const html = `<main class="show">${all.map(({ c, cols }) => `<div class="${cols === 12 ? 'wide' : c.id === 'stacked-cubes' ? 'fill' : ''}" style="--c:${cols}">${c.html}</div>`).join('')}</main>`;
  return page({ ...all[0]!.c, id: 'show', name: 'A page in this look', layout: 'fill', css, html, js: all.map(({ c }) => c.js).filter(Boolean).join('\n') }, look);
}

/** Changes the look of the page that is already there. */
export function dress(doc: Document, look: Look) {
  const root = doc.documentElement; root.style.colorScheme = look.dark ? 'dark' : 'light';
  for (const line of tokens(look).split('\n')) { const [, name, value] = line.match(/^\s*(--[\w-]+): (.*);$/)!; root.style.setProperty(name!, value!); }
}
