import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'honest-progress',
  name: 'Progress with an honest estimate',
  exported: 'HonestProgress',
  group: 'Loading and 3D',
  sentence: 'It shows when it will probably be done, and how sure it is. Let Piet rest, and it says that nothing moves.',
  how: 'The line is time and not percent. Every finished step is timed, recent ones count for more, and from the mean and the spread it works out the earliest and the latest end. The hill between them is its doubt. It gets narrower as it learns, and when a step takes far too long, it grows again and says so.',
  behaviours: ['learns the pace', 'shows its doubt', 'admits a standstill', 'rescales itself'],
  inputs: ['time', 'pointer'],
  dependencies: [],
  demo: {},
  usage: `import { HonestProgress } from '@/components/honest-progress';

<HonestProgress label="Photos" done={uploaded} of={photos.length} />`,
  props: [
    { name: 'label', type: 'string', does: 'Says what is going on, for screen readers. Required.' },
    { name: 'done', type: 'number', does: 'How many steps are finished. Set it back to 0 to start again. Required.' },
    { name: 'of', type: 'number', does: 'How many there are. Required.' },
    { name: 'memory', type: 'number', standard: '5', does: 'How many of the last steps count most.' },
    { name: 'doubt', type: 'number', standard: '1.6', does: 'How careful it is. More makes the hill wider.' },
    { name: 'patience', type: 'number', standard: '2.5', does: 'How many times the usual a step may take before it says that nothing moves.' },
    { name: 'ease', type: 'number', standard: '5', does: 'How quickly the picture follows the numbers.' },
  ],
  options: [
    { prop: 'memory', name: 'Memory', react: 'memory = ', html: 'const memory = ', min: 1.5, max: 40, step: 0.5 },
    { prop: 'doubt', name: 'Doubt', react: 'doubt = ', html: 'const doubt = ', min: 0.1, max: 6, step: 0.1 },
    { prop: 'patience', name: 'Patience', react: 'patience = ', html: 'const patience = ', min: 1.1, max: 10, step: 0.1 },
    { prop: 'ease', name: 'Ease', react: 'ease = ', html: 'const ease = ', min: 0.5, max: 30, step: 0.5 },
  ],
  traced: '.guess-band',
  parts: [
    {
      name: 'Line',
      selector: '.guess-line',
      react: ['<path className="guess-band" />', 'function guess() {', '.guess-band {'],
      html: ['<path class="guess-band"/>', 'function guess() {', '.guess-band {'],
    },
    {
      name: 'Words',
      selector: '.guess-words',
      react: ['<p className="guess-words" role="status" />', 'function say(early: number, late: number, stalled: boolean) {'],
      html: ['<p class="guess-words" role="status">', 'function say(early, late, stalled) {'],
    },
  ],
  keys: [{ press: 'None', does: 'It only tells. In the example, Enter starts and stops Piet' }],
  calm: 'With reduced motion on, the hill changes its place without gliding. Time still passes.',
  cleanUp: 'On unmount it cancels its animation frame and disconnects its ResizeObserver.',
  mustNotBreak: [
    'It never invents a number. Before the second step it says that it does not know.',
    'Words change once a second at most, so that one can read them and a screen reader is not flooded.',
    'It never runs to 99 percent and waits there.',
    'When everything is done it says how long it took, and stops drawing.',
    'It is a real progress bar with a value.',
  ],
  related: ['skeleton-to-content', 'status-button', 'filings-loader'],
};
