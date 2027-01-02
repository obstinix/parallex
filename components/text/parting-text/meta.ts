import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'parting-text',
  name: 'Text that parts round the pointer',
  exported: 'PartingText',
  group: 'Text',
  sentence: 'The pointer becomes a stone in the paragraph. Words step aside for it, line by line, and close again behind it.',
  how: 'The pointer carries a round hole. For each line it crosses, the hole is as wide as the circle is at that height. Words left of the pointer slide left and words right of it slide right, each pushing the next only as far as it must, so the order and the lines never change. Stone and words hang on the same spring, so they stay in step however fast you go.',
  behaviours: ['follows the pointer', 'text makes room', 'words push each other'],
  inputs: ['pointer'],
  dependencies: [],
  demo: {},
  usage: `import { PartingText } from '@/components/parting-text';

<p>
  <PartingText text="When fog comes in off the Skerrow bank I light the lamp an hour early." />
</p>`,
  props: [
    { name: 'text', type: 'string', does: 'The paragraph. Required.' },
    { name: 'radius', type: 'number', standard: '92', does: 'Radius of the hole, in pixels. In narrow text it stays under a sixth of the width.' },
    { name: 'squeeze', type: 'number', standard: '0.8', does: 'How far spaces may shrink when words are pushed together. 1 keeps them whole.' },
    { name: 'stiffness', type: 'number', standard: '480', does: 'How quickly the stone follows and words get out of its way.' },
    { name: 'damping', type: 'number', standard: '36', does: 'How soon they stop moving.' },
  ],
  options: [
    { prop: 'radius', name: 'Radius', react: 'radius = ', html: 'const radius = ', min: 20, max: 240, step: 2, unit: 'px' },
    { prop: 'squeeze', name: 'Squeeze', react: 'squeeze = ', html: 'const squeeze = ', min: 0, max: 1, step: 0.05 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 40, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.parting-word:nth-of-type(30)',
  parts: [
    {
      name: 'Words',
      selector: '.parting-word',
      react: ['<span className="parting-word">{word}</span>', "words[i]!.goal = edge - words[i]!.right;", "words[i]!.goal = edge - words[i]!.left;", 'word.element.style.transform =', '.parting-word {'],
      html: ["span.className = 'parting-word';", 'words[i].goal = edge - words[i].right;', 'words[i].goal = edge - words[i].left;', 'word.element.style.transform =', '.parting-word {'],
    },
    {
      name: 'Stone',
      selector: '.parting-stone',
      react: ['<span className="parting-stone" aria-hidden="true" />', 'stone.style.transform =', '.parting-stone {'],
      html: ["stone.className = 'parting-stone';", 'stone.style.transform =', '.parting-stone {'],
    },
    {
      name: 'Paragraph',
      selector: '.parting',
      react: ['className="parting"', 'hole.wanted = 1;', '.parting {'],
      html: ['<span class="parting">', 'hole.wanted = 1;', '.parting {'],
    },
  ],
  keys: [],
  calm: 'With reduced motion on, words jump to their new places without sliding, and the hole opens at full size.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners with one abort signal.',
  mustNotBreak: [
    'The text stays one selectable paragraph in its natural order, and screen readers read it as such.',
    'Lines never rewrap. Words only slide sideways, and never past each other.',
    'Only transforms change, so the page is not laid out again while the pointer moves.',
    'The animation frame stops when every word is at rest.',
    'On touch screens the page still scrolls up and down.',
  ],
  related: ['weight-by-distance', 'snap-to-target', 'words-in-filings'],
};
