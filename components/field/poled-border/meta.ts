import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'poled-border',
  name: 'Poled border',
  exported: 'PoledBorder',
  group: 'Field',
  sentence: 'A panel with a magnet in its rim. The filings heap up at the edge nearest to you, or nearest to the field you are typing in.',
  how: 'The border is one long line, and every filing has its own place on it. Two poles sit on that line, always on opposite sides. A filing close to a pole slides towards it and stands further out, and all of them turn along the lines between the two. When you move, the first pole runs along the rim to follow you.',
  behaviours: ['follows the pointer', 'follows the focus', 'gathers at the edge', 'works on any panel'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { PoledBorder } from '@/components/poled-border';

<PoledBorder>
  <form>
    <label>Name <input /></label>
  </form>
</PoledBorder>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'What is in the panel. Required.' },
    { name: 'count', type: 'number', standard: '1700', does: 'How many filings hold on to the rim.' },
    { name: 'needle', type: 'number', standard: '6', does: 'Half the length of a filing at a pole, in pixels.' },
    { name: 'band', type: 'number', standard: '15', does: 'How far they reach out from the rim, in pixels. Twice as far at a pole.' },
    { name: 'gather', type: 'number', standard: '130', does: 'How far along the rim a pole pulls them in, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '60', does: 'How hard the pole is pulled towards you.' },
    { name: 'damping', type: 'number', standard: '13', does: 'How soon it stops.' },
  ],
  options: [
    { prop: 'count', name: 'Filings', react: 'count = ', html: 'const count = ', min: 200, max: 5000, step: 50 },
    { prop: 'needle', name: 'Needle', react: 'needle = ', html: 'const needle = ', min: 3, max: 16, step: 0.5, unit: 'px' },
    { prop: 'band', name: 'Band', react: 'band = ', html: 'const band = ', min: 3, max: 22, step: 1, unit: 'px' },
    { prop: 'gather', name: 'Gather', react: 'gather = ', html: 'const gather = ', min: 20, max: 400, step: 5, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 5, max: 300, step: 5 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 50, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.poled-inside',
  parts: [
    {
      name: 'Filings',
      selector: '.poled canvas',
      react: ['<canvas aria-hidden="true" />', 'wanted += (far * pull * 0.62) / whole;', '.poled canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'wanted += (far * pull * 0.62) / whole;', '.poled canvas {'],
    },
    {
      name: 'Panel',
      selector: '.poled-inside',
      react: ['<div className="poled-inside">{children}</div>', '.poled-inside {'],
      html: ['<div class="poled-inside">', '.poled-inside {'],
    },
  ],
  keys: [{ press: 'Tab', does: 'Moves the focus in the panel, and the heap follows it' }],
  calm: 'With reduced motion on, the filings are at the new place at once and keep the colour of cold steel.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'Everything in the panel works as it did. The canvas lies outside and takes no pointer events.',
    'The focus ring of a field stays. The heap is an extra, not the sign.',
    'The pole takes the shorter way round.',
    'It follows the panel when that changes its size, and uses its corner radius.',
    'When nothing moves, no frame runs.',
  ],
  related: ['heat-edge', 'filings', 'press-ring'],
};
