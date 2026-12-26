/** How a component is framed as a poster on the wall. The component itself is never changed, only the room around it. */
import { DEFAULT_LOOK, type Look } from './core.ts';

export interface Stage { cols: number; rows: number; zoom: number; look: Look; act?: 'wander' | 'press' | 'key'; press?: string }
const key: Look = DEFAULT_LOOK, night: Look = { ...DEFAULT_LOOK, dark: true }, paper: Look = { ...DEFAULT_LOOK, palette: 'Paper' };
/** Out of 12 columns. The order is the order on the wall. */
export const STAGES: Record<string, Stage> = {
  'record-crate': { cols: 7, rows: 7, zoom: 1.12, look: key, act: 'key', press: '.crate' },
  'paper-relief': { cols: 5, rows: 4, zoom: .8, look: night, act: 'wander' },
  'event-ticket': { cols: 5, rows: 3, zoom: 1.02, look: paper },
  'slat-type': { cols: 12, rows: 5, zoom: 1.05, look: paper, act: 'wander' },
  'tilt-card': { cols: 4, rows: 6, zoom: 1.12, look: night, act: 'wander' },
  'number-stepper': { cols: 4, rows: 3, zoom: 2.05, look: key, act: 'press', press: 'button:last-child' },
  globe: { cols: 4, rows: 6, zoom: 1.12, look: paper },
  'magnetic-button': { cols: 4, rows: 3, zoom: 1.5, look: paper, act: 'wander' },
  'rolling-lines': { cols: 8, rows: 5, zoom: .9, look: night },
  'day-night-switch': { cols: 4, rows: 5, zoom: 2.4, look: key, act: 'press', press: 'button' },
  'product-anatomy': { cols: 7, rows: 5, zoom: .74, look: key, act: 'press', press: '[aria-pressed=false]' },
  'solid-viewer': { cols: 5, rows: 5, zoom: 1, look: night },
};
/** Everything not staged by hand yet. */
export const plain = (layout: string, n: number): Stage => ({ cols: 4, rows: 4, zoom: layout === 'center' ? 1 : .55, look: [key, paper, night, paper][n % 4]! });
