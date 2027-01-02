import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'crossing-tickers',
  name: 'Crossing tickers',
  exported: 'CrossingTickers',
  group: 'Carousel and ticker',
  sentence: 'Two tapes, crossed, and wound on the same roll. Pull one, and the other runs the other way.',
  how: 'There is only one number, how much tape has been pulled. The upper tape shows it as it is, the lower one turned round and a little shorter. Your movement is measured along the tape you hold, so a pull up the slope counts in full. The letters slant with the speed and stand up again as it runs out.',
  behaviours: ['drag either one', 'linked', 'runs on', 'slants with speed'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { CrossingTickers } from '@/components/crossing-tickers';

<div style={{ height: 480, fontSize: 90 }}>
  <CrossingTickers label="Wet paint. Tomas touched it" under="Wet paint" over="Tomas touched it" />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Both texts once, for screen readers. Required.' },
    { name: 'over', type: 'ReactNode', does: 'Text of the upper tape. It is repeated. Required.' },
    { name: 'under', type: 'ReactNode', does: 'Text of the lower tape. Required.' },
    { name: 'rise', type: 'number', standard: '11', does: 'How steeply the upper tape climbs, in degrees.' },
    { name: 'fall', type: 'number', standard: '7', does: 'How steeply the lower one falls, in degrees.' },
    { name: 'friction', type: 'number', standard: '1.5', does: 'How soon the tapes stop.' },
    { name: 'link', type: 'number', standard: '0.8', does: 'How far the lower tape runs for each pixel of the upper one.' },
    { name: 'slant', type: 'number', standard: '0.011', does: 'How much the letters slant with the speed.' },
  ],
  options: [
    { prop: 'rise', name: 'Rise', react: 'rise = ', html: 'const rise = ', min: 3, max: 40, step: 1, unit: '°' },
    { prop: 'fall', name: 'Fall', react: 'fall = ', html: 'const fall = ', min: 3, max: 40, step: 1, unit: '°' },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.1, max: 9, step: 0.1 },
    { prop: 'link', name: 'Link', react: 'link = ', html: 'const link = ', min: 0.1, max: 3, step: 0.1 },
    { prop: 'slant', name: 'Slant', react: 'slant = ', html: 'const slant = ', min: 0.001, max: 0.05, step: 0.001 },
  ],
  traced: '.tapes-run span',
  parts: [
    {
      name: 'Upper tape',
      selector: '.tapes-tape[data-over]',
      react: ['data-over={which === 1 || undefined}', 'const way = tape ? pulled : -pulled * link;', '.tapes-tape[data-over] {'],
      html: ['<div class="tapes-tape" data-over aria-hidden="true">', 'const way = tape ? pulled : -pulled * link;', '.tapes-tape[data-over] {'],
    },
    {
      name: 'Lower tape',
      selector: '.tapes-tape:not([data-over])',
      react: ['className="tapes-tape"', 'const much = held.tape ? moved : -moved / read().link;', '.tapes-tape {'],
      html: ['<div class="tapes-tape" aria-hidden="true">', 'const much = held.tape ? moved : -moved / read().link;', '.tapes-tape {'],
    },
  ],
  keys: [{ press: 'Arrow left and right', does: 'Pull the tape, and again to pull harder' }],
  calm: 'With reduced motion on, the tapes stop where you let go and the letters stay upright.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The texts are read out once, not nine times.',
    'It stands still until somebody pulls.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'There is no seam, however far you pull.',
    'The upper tape covers the lower one cleanly where they cross.',
  ],
  related: ['draggable-ticker', 'leaning-ticker', 'words-on-a-path'],
};
