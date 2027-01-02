import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'heat-edge',
  name: 'Heat edge',
  exported: 'HeatEdge',
  group: 'Buttons and switches',
  sentence: 'The rim is a strip of steel and the pointer is a flame. It takes colour where you are, and cools behind you.',
  how: 'The rim is cut into pieces about three pixels long, and each keeps its own heat. In every frame a piece shares heat with its two neighbours, loses some to the air and gains some from the pointer. A press sends full heat round the whole rim, starting from where you pressed. The colours are the ones steel takes as it is tempered.',
  behaviours: ['follows the pointer', 'heat spreads and cools', 'answers a press', 'colour carries meaning'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { HeatEdge } from '@/components/heat-edge';

<HeatEdge onClick={() => light()}>Light the forge</HeatEdge>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'The label. Required.' },
    { name: 'line', type: 'number', standard: '4', does: 'Width of the rim at rest, in pixels. It swells when it is hot.' },
    { name: 'reach', type: 'number', standard: '64', does: 'How far the heat of the pointer reaches, in pixels.' },
    { name: 'spread', type: 'number', standard: '900', does: 'How quickly heat runs along the rim.' },
    { name: 'cooling', type: 'number', standard: '1.3', does: 'How quickly it is lost. Smaller glows longer.' },
    { name: '...rest', type: 'ButtonHTMLAttributes', does: 'Everything else a button takes, such as onClick, disabled and type.' },
  ],
  options: [
    { prop: 'line', name: 'Line', react: 'line = ', html: 'const line = ', min: 3, max: 8, step: 0.5, unit: 'px' },
    { prop: 'reach', name: 'Reach', react: 'reach = ', html: 'const reach = ', min: 12, max: 220, step: 4, unit: 'px' },
    { prop: 'spread', name: 'Spread', react: 'spread = ', html: 'const spread = ', min: 10, max: 4000, step: 10 },
    { prop: 'cooling', name: 'Cooling', react: 'cooling = ', html: 'const cooling = ', min: 0.1, max: 6, step: 0.1 },
  ],
  traced: '.heat-edge',
  parts: [
    {
      name: 'Rim',
      selector: '.heat-edge-rim',
      react: ['<canvas className="heat-edge-rim" aria-hidden="true" />', 'pen.lineWidth = line * (1 + warm * 1.1);', 'next[i] = heat[i]! + (before + after - 2 * heat[i]!) * Math.min(0.48, share);', '.heat-edge-rim {'],
      html: ['<canvas class="heat-edge-rim" aria-hidden="true"></canvas>', 'pen.lineWidth = line * (1 + warm * 1.1);', 'next[i] = heat[i] + (before + after - 2 * heat[i]) * Math.min(0.48, share);', '.heat-edge-rim {'],
    },
    {
      name: 'Button',
      selector: '.heat-edge',
      react: ['<button ref={root} type="button"', '.heat-edge {'],
      html: ['<button type="button" class="heat-edge forge-main">', '.heat-edge {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Warms the whole rim while the button has the focus' },
    { press: 'Space or Enter', does: 'Presses it, and sends heat round the rim' },
  ],
  calm: 'With reduced motion on, nothing spreads or cools. The rim takes one even colour while you point at it or focus it.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'It is a plain button and takes everything a button takes.',
    'The focus ring is there as well. Colour is never the only sign.',
    'When no heat moves, no frame runs, also while the pointer rests on it.',
    'The canvas never takes a pointer event and is hidden from screen readers.',
    'The rim follows the radius you give the button in CSS.',
  ],
  related: ['polarity-switch', 'snap-to-target', 'filings'],
};
