import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'weight-by-distance',
  name: 'Weight by distance',
  exported: 'WeightByDistance',
  group: 'Text',
  sentence: 'Hairline letters that put on weight as the pointer comes near, and lose it again when it goes.',
  how: 'A variable font holds every weight from thin to black, so a letter can have any of them. Each letter measures how far the pointer is and a spring carries its weight there. Heavy letters are also wider, so the whole line makes room, and nothing is scaled or blurred.',
  behaviours: ['follows the pointer', 'variable font', 'text reacts to the cursor'],
  inputs: ['pointer'],
  dependencies: [],
  demo: {},
  usage: `import { WeightByDistance } from '@/components/weight-by-distance';

<h1>
  <WeightByDistance text={'Heavier\\nthe nearer\\nyou come'} />
</h1>`,
  props: [
    { name: 'text', type: 'string', does: 'The words. A line break starts a new line. Required.' },
    { name: 'lightest', type: 'number', standard: '220', does: 'Weight of a letter far from the pointer. Use the lowest your font has.' },
    { name: 'heaviest', type: 'number', standard: '900', does: 'Weight of a letter right under the pointer.' },
    { name: 'reach', type: 'number', standard: '300', does: 'How far from the pointer letters still react, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '190', does: 'How quickly a letter takes on weight.' },
    { name: 'damping', type: 'number', standard: '20', does: 'How soon it stops wavering.' },
  ],
  options: [
    { prop: 'lightest', name: 'Lightest', react: 'lightest = ', html: 'const lightest = ', min: 200, max: 900, step: 10 },
    { prop: 'heaviest', name: 'Heaviest', react: 'heaviest = ', html: 'const heaviest = ', min: 200, max: 900, step: 10 },
    { prop: 'reach', name: 'Reach', react: 'reach = ', html: 'const reach = ', min: 60, max: 800, step: 10, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 500, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 50, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.weight-letter:last-child',
  parts: [
    {
      name: 'Letter',
      selector: '.weight-letter',
      react: ['className="weight-letter"', 'const goal = near * near * (3 - 2 * near);', 'letter.element.style.fontWeight =', 'letter.element.style.fontStretch =', '.weight-letter {'],
      html: ["span.className = 'weight-letter';", 'const goal = near * near * (3 - 2 * near);', 'letter.element.style.fontWeight =', 'letter.element.style.fontStretch =', '.weight-letter {'],
    },
    {
      name: 'Line',
      selector: '.weight-line',
      react: ['className="weight-line"', '.weight-line {'],
      html: ["row.className = 'weight-line';", '.weight-line {'],
    },
  ],
  keys: [],
  calm: 'With reduced motion on, letters still answer to the pointer, because nothing travels, but they change weight at once and not through a spring.',
  cleanUp: 'On unmount it cancels its animation frame and removes its listeners with one abort signal.',
  mustNotBreak: [
    'Screen readers get the text once, as whole words, and not letter by letter.',
    'Lines never rewrap while letters change width.',
    'All positions are read before any weight is written, so a frame lays out the page once.',
    'The animation frame stops when every letter has its weight.',
    'It needs a variable font with a weight axis. With any other font the steps are coarse.',
  ],
  related: ['parting-text', 'words-in-filings', 'snap-to-target'],
};
