import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'filings-loader',
  name: 'Filings loader',
  exported: 'FilingsLoader',
  group: 'Loading and 3D',
  sentence: 'A dish of iron filings with a magnet going round under it. When the search is over, they lie down as a tick.',
  how: 'Two poles circle under the dish, and every needle turns to the direction of their field, late and a little too far, because it has weight. That makes the wave. At the end the poles are taken away, and the needles that happen to lie on the tick turn along it. None of them changes its place.',
  behaviours: ['goes round while busy', 'needles lag behind', 'ends in a tick', 'stands still at rest'],
  inputs: ['time', 'pointer'],
  dependencies: [],
  demo: {},
  usage: `import { FilingsLoader } from '@/components/filings-loader';

<div style={{ width: 120 }}>
  <FilingsLoader label="Loading the map" busy={loading} />
</div>`,
  props: [
    { name: 'busy', type: 'boolean | null', does: 'True while it works, false when it is done, null before it has begun. Required.' },
    { name: 'label', type: 'string', does: 'Says what one is waiting for, for screen readers. Required.' },
    { name: 'needles', type: 'number', standard: '560', does: 'How many needles are in the dish.' },
    { name: 'speed', type: 'number', standard: '2.6', does: 'How fast the magnet goes round, in radians a second.' },
    { name: 'reach', type: 'number', standard: '0.5', does: 'How far its field reaches.' },
    { name: 'drag', type: 'number', standard: '7', does: 'How much the needles are slowed down.' },
  ],
  options: [
    { prop: 'needles', name: 'Needles', react: 'needles = ', html: 'const needles = ', min: 80, max: 2400, step: 20 },
    { prop: 'speed', name: 'Speed', react: 'speed = ', html: 'const speed = ', min: 0.2, max: 14, step: 0.1 },
    { prop: 'reach', name: 'Reach', react: 'reach = ', html: 'const reach = ', min: 0.1, max: 1.6, step: 0.05 },
    { prop: 'drag', name: 'Drag', react: 'drag = ', html: 'const drag = ', min: 0.5, max: 30, step: 0.5 },
  ],
  traced: '.dish',
  parts: [
    {
      name: 'Dish',
      selector: '.dish',
      react: ['<canvas aria-hidden="true" />', 'const poles = [', '.dish {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'const poles = [', '.dish {'],
    },
  ],
  keys: [{ press: 'None', does: 'It only tells. In the example, Enter starts the search' }],
  calm: 'With reduced motion on, the needles lie in the field without turning, and the words say that it is busy.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listener.',
  mustNotBreak: [
    'It is a progress bar without a value while it works, and says when it is done.',
    'No frame is drawn before it starts and after the tick lies still.',
    'It works at 24 pixels as well as at 400. Use fewer needles when it is small.',
    'It takes its colours from the text around it, by day and by night.',
    'If it is done at once, it still ends in a clean tick.',
  ],
  related: ['honest-progress', 'like-with-matter', 'words-in-filings'],
};
