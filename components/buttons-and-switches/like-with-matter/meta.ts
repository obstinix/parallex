import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'like-with-matter',
  name: 'Like with matter',
  exported: 'LikeWithMatter',
  group: 'Buttons and switches',
  sentence: 'The heart is a magnet. Press it, and filings come from all sides to fill it. Press again, and they drop.',
  how: 'Each grain has a home inside the heart, and the closer it gets, the harder it is pulled. They start with a sideways push, so they come in on curves and not in straight lines. On the way a grain points where it flies, at home it lies along the outline. When you take the like back, gravity does the rest.',
  behaviours: ['gathers', 'falls', 'turn round halfway', 'works on any background'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { LikeWithMatter } from '@/components/like-with-matter';

<LikeWithMatter label="Like this photo" count={41} onLike={(liked) => save(liked)} />`,
  props: [
    { name: 'label', type: 'string', does: 'What is liked, for screen readers. Required.' },
    { name: 'count', type: 'number', does: 'How many likes there are, yours included if it is set. Required.' },
    { name: 'liked', type: 'boolean', does: 'Whether it is liked at first.' },
    { name: 'onLike', type: '(liked: boolean) => void', does: 'Runs on every press.' },
    { name: 'grains', type: 'number', standard: '420', does: 'How many grains fill the heart.' },
    { name: 'pull', type: 'number', standard: '62', does: 'How strong the magnet is.' },
    { name: 'drag', type: 'number', standard: '5.4', does: 'How much the air slows them.' },
  ],
  options: [
    { prop: 'grains', name: 'Grains', react: 'grains = ', html: 'const grains = ', min: 60, max: 1600, step: 20 },
    { prop: 'pull', name: 'Pull', react: 'pull = ', html: 'const pull = ', min: 8, max: 300, step: 2 },
    { prop: 'drag', name: 'Drag', react: 'drag = ', html: 'const drag = ', min: 1.1, max: 20, step: 0.1 },
  ],
  traced: '.like svg',
  parts: [
    {
      name: 'Heart',
      selector: '.like',
      react: ['<canvas aria-hidden="true" />', 'const force = pull * (1 + 60 / (far + 14));', '.like canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'const force = pull * (1 + 60 / (far + 14));', '.like canvas {'],
    },
  ],
  keys: [{ press: 'Enter or Space', does: 'Likes it, or takes it back' }],
  calm: 'With reduced motion on, the heart is full or empty at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listener.',
  mustNotBreak: [
    'It is one toggle button, and screen readers hear whether it is pressed.',
    'The count changes at the press and does not wait for the grains.',
    'Press again while they are flying, and they turn to dust from where they are.',
    'The canvas never catches a click, however far it reaches.',
    'When the last grain lies still, no more frames are drawn.',
  ],
  related: ['words-in-filings', 'dissolve-and-reform', 'polarity-switch'],
};
