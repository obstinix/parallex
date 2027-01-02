import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'words-on-a-path',
  name: 'Words on a path',
  exported: 'WordsOnAPath',
  group: 'Text',
  sentence: 'The path is a rope with its own weight. Pull it, let go, and the words swing with it.',
  how: 'The rope is thirty knots, each a fixed distance from the next, falling 180 times a second. Two of them are tied to the edges. Each letter knows how far along the rope it stands and takes its place and its slope from the knots around it. Grabbing the rope ties one more knot, to your hand.',
  behaviours: ['a rope with weight', 'drag', 'answers a passing pointer', 'text on a curve'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { WordsOnAPath } from '@/components/words-on-a-path';

<div style={{ height: 420, fontSize: 64 }}>
  <WordsOnAPath text="No boats beyond this rope" />
</div>`,
  props: [
    { name: 'text', type: 'string', does: 'What hangs on the rope. It must be shorter than the rope. Required.' },
    { name: 'slack', type: 'number', standard: '1.09', does: 'Length of the rope, compared with the distance between its ends.' },
    { name: 'gravity', type: 'number', standard: '1900', does: 'How heavy it is, in pixels a second squared.' },
    { name: 'friction', type: 'number', standard: '0.9', does: 'How soon it hangs still again.' },
    { name: 'rise', type: 'number', standard: '0.3', does: 'Where its ends are tied, as a share of the height from the top.' },
  ],
  options: [
    { prop: 'slack', name: 'Slack', react: 'slack = ', html: 'const slack = ', min: 1.01, max: 1.6, step: 0.01 },
    { prop: 'gravity', name: 'Gravity', react: 'gravity = ', html: 'const gravity = ', min: 100, max: 8000, step: 50 },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.1, max: 8, step: 0.1 },
    { prop: 'rise', name: 'Rise', react: 'rise = ', html: 'const rise = ', min: 0.05, max: 0.8, step: 0.05 },
  ],
  traced: '.rope button span:nth-child(12)',
  parts: [
    {
      name: 'Rope',
      selector: '.rope svg',
      react: ['<path />', 'const much = ((far - long) / far) * 0.5;', '.rope path {'],
      html: ['<path/>', 'const much = ((far - long) / far) * 0.5;', '.rope path {'],
    },
    {
      name: 'Letters',
      selector: '.rope button span',
      react: ['<span key={index} aria-hidden="true">{letter}</span>', 'letter.style.transform =', '.rope button span {'],
      html: ['<span aria-hidden="true">${letter}</span>', 'letter.style.transform =', '.rope button span {'],
    },
  ],
  keys: [
    { press: 'Space, Enter or arrow down', does: 'Plucks the rope' },
    { press: 'Arrow left and right', does: 'Slide the words along it' },
  ],
  calm: 'With reduced motion on, the rope follows your hand but does not swing afterwards.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The text is read out as one sentence.',
    'Letters keep their shape. They turn with the rope and are never bent.',
    'The ends stay tied, however hard you pull.',
    'The parent gives it a height.',
    'When the rope hangs still, no frame runs.',
  ],
  related: ['parting-text', 'draggable-ticker', 'split-and-settle'],
};
