/** How a component is framed as a poster on the wall. The component itself is never changed, only the room around it. */
import { DEFAULT_LOOK, type Component, type Look } from './core.ts';

export interface Stage { cols: number; rows: number; zoom: number; look: Look; act?: 'wander' | 'press' | 'key' | 'scroll' | 'hover'; press?: string; least?: number }
const key: Look = DEFAULT_LOOK, night: Look = { ...DEFAULT_LOOK, dark: true }, paper: Look = { ...DEFAULT_LOOK, palette: 'Paper' };
/** Out of 12 columns. The order is the order on the wall. */
export const STAGES: Record<string, Stage> = {
  'record-crate': { cols: 7, rows: 7, zoom: 1.12, look: key, act: 'key', press: '.crate', least: .9 },
  halftone: { cols: 5, rows: 7, zoom: .8, look: paper, act: 'wander' },
  'slat-type': { cols: 12, rows: 5, zoom: 1.05, look: paper, act: 'wander' },
  'poster-wall': { cols: 8, rows: 7, zoom: .8, look: key },
  'tilt-card': { cols: 4, rows: 7, zoom: 1.12, look: night, act: 'wander' },
  'split-flap': { cols: 7, rows: 4, zoom: .82, look: key, act: 'press', press: 'button' },
  'needle-field': { cols: 5, rows: 4, zoom: .9, look: night, act: 'wander' },
  'dial-menu': { cols: 5, rows: 6, zoom: .8, look: paper, act: 'key', press: 'a[tabindex="0"]' },
  'parallax-layers': { cols: 7, rows: 6, zoom: .6, look: night, act: 'wander' },
  'x-ray-lens': { cols: 6, rows: 5, zoom: .9, look: key, act: 'wander' },
  'slat-wipe': { cols: 6, rows: 5, zoom: .6, look: key, act: 'press', press: 'nav button:last-child' },
  'picture-ring': { cols: 8, rows: 6, zoom: .92, look: key, act: 'press', press: 'button:last-of-type' },
  'paper-relief': { cols: 4, rows: 6, zoom: .8, look: night, act: 'wander' },
  'event-ticket': { cols: 6, rows: 4, zoom: 1.15, look: paper },
  'tunnel-type': { cols: 6, rows: 4, zoom: .6, look: night, act: 'scroll' },
  'liquid-type': { cols: 7, rows: 6, zoom: .8, look: night, act: 'wander' },
  'blinds-gallery': { cols: 12, rows: 6, zoom: 1.05, look: key, act: 'hover', press: 'button' },
  'ink-reveal': { cols: 6, rows: 5, zoom: .7, look: key, act: 'press', press: 'button' },
  'fold-poster': { cols: 6, rows: 5, zoom: .7, look: paper },
  'sideways-gallery': { cols: 8, rows: 6, zoom: .72, look: paper, act: 'scroll' },
  'swipe-deck': { cols: 4, rows: 7, zoom: 1.05, look: key, act: 'press', press: 'button:last-child' },
  'turning-page': { cols: 6, rows: 5, zoom: .84, look: night, act: 'press', press: 'button:not(:disabled):last-of-type' },
  'weight-wave': { cols: 6, rows: 3, zoom: 1, look: key, act: 'wander' },
  'terrain-flight': { cols: 6, rows: 5, zoom: .7, look: night },
  'photo-lightbox': { cols: 4, rows: 4, zoom: .86, look: paper },
  'before-after': { cols: 6, rows: 5, zoom: 1, look: paper },
  'swatch-product': { cols: 4, rows: 6, zoom: 1.05, look: paper, act: 'press', press: 'input' },
  'article-row': { cols: 6, rows: 4, zoom: .92, look: paper },
  'growing-card': { cols: 4, rows: 5, zoom: 1.15, look: key },
  'flip-card': { cols: 4, rows: 5, zoom: 1, look: night, act: 'press', press: 'button' },
  'number-stepper': { cols: 4, rows: 3, zoom: 2.05, look: key, act: 'press', press: 'button:last-child' },
  'magnetic-button': { cols: 4, rows: 3, zoom: 1.4, look: paper, act: 'wander' },
  'rolling-lines': { cols: 4, rows: 3, zoom: .6, look: night },
  globe: { cols: 4, rows: 5, zoom: 1, look: paper },
  'product-anatomy': { cols: 8, rows: 5, zoom: .74, look: key, act: 'press', press: '[aria-pressed=false]' },
  'solid-viewer': { cols: 6, rows: 5, zoom: 1, look: night },
  'shape-shift': { cols: 6, rows: 5, zoom: 2.6, look: key },
};
/** Everything not staged by hand yet. */
export const plain = (layout: string, n: number): Stage => ({ cols: 4, rows: 4, zoom: layout === 'center' ? 1 : .55, look: [key, paper, night, paper][n % 4]! });
export const frameOf = (c: Pick<Component, 'id' | 'layout'>, n: number): Stage => STAGES[c.id] ?? plain(c.layout, n);
