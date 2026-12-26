/** The page in the Studio. It is put together from the library, and only its variables change. */
import { page, tokens, type Component, type Look } from './core.ts';

const PIECES = [['responsive-bar', 12], ['closing-call', 12], ['event-ticket', 7], ['number-stepper', 5], ['swatch-product', 4], ['ranked-bars', 8], ['person-card', 5], ['arc-gauge', 3], ['donation-picker', 4], ['stacked-cubes', 5], ['faq-search', 7], ['newsletter-close', 12]] as const;
export const SHOWN = PIECES.map(([id]) => id);

export function showcase(get: (id: string) => Component, look: Look): string {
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
