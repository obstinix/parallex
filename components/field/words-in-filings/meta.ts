import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'words-in-filings',
  name: 'Words in filings',
  exported: 'WordsInFilings',
  group: 'Field',
  sentence: 'Words made of needles that lie along the strokes of each letter. Press, and the same needles become the next word.',
  how: 'The word is drawn once, small and off screen. Each needle takes one point of it and the direction of the nearest edge, so it lies the way a brush stroke would. To change words, old and new places are both sorted from left to right and paired in that order, which keeps the paths short and stops them crossing.',
  behaviours: ['morphs between words', 'parts round the pointer', 'text made of particles', 'changes on click'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: { height: '100vh' },
  usage: `import { WordsInFilings } from '@/components/words-in-filings';

<WordsInFilings words={['Hold still', 'Let go', 'Once more']} />`,
  props: [
    { name: 'words', type: 'string[]', does: 'What it spells, in order. Each press moves on by one. Required.' },
    { name: 'height', type: 'number | string', standard: '320', does: 'Height, in pixels or as any CSS length. It fills the width, and the word is set as large as fits.' },
    { name: 'count', type: 'number', standard: '7000', does: 'How many needles there are. Every word uses all of them.' },
    { name: 'needle', type: 'number', standard: '5', does: 'Half the length of a needle, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '70', does: 'How hard each needle is pulled to its place.' },
    { name: 'damping', type: 'number', standard: '11', does: 'How quickly a needle stops swinging round its place.' },
    { name: 'reach', type: 'number', standard: '90', does: 'How far from the pointer needles are pushed away, in pixels.' },
  ],
  options: [
    { prop: 'count', name: 'Needles', react: 'count = ', html: 'const count = ', min: 1000, max: 14000, step: 500 },
    { prop: 'needle', name: 'Needle', react: 'needle = ', html: 'const needle = ', min: 2, max: 12, step: 0.5, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 15, max: 220, step: 5 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 30, step: 1 },
    { prop: 'reach', name: 'Reach', react: 'reach = ', html: 'const reach = ', min: 0, max: 240, step: 10, unit: 'px' },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.words-said',
  parts: [
    {
      name: 'Needles',
      selector: '.words canvas',
      react: ['<canvas aria-hidden="true" />', 'let ax = (goal.x - sliver.x) * spring - sliver.vx * damping;', 'let ay = (goal.y - sliver.y) * spring - sliver.vy * damping;', '.words canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'let ax = (goal.x - sliver.x) * spring - sliver.vx * damping;', 'let ay = (goal.y - sliver.y) * spring - sliver.vy * damping;', '.words canvas {'],
    },
    {
      name: 'Button',
      selector: '.words',
      react: ['className="words"', 'onClick={() => setAt((now) => (now + 1) % words.length)}', '.words {'],
      html: ['<button type="button" class="words"', "root.addEventListener('click', () => {", '.words {'],
    },
  ],
  keys: [{ press: 'Space or Enter', does: 'Goes to the next word' }],
  calm: 'With reduced motion on, the next word appears in place. No needle travels and the pointer moves nothing.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes every listener with one abort signal.',
  mustNotBreak: [
    'It is a button, and the current word is its name. A change is announced politely.',
    'Every needle is kept. None is added or faded out between words.',
    'A press in the middle of a change sends the needles on from where they are.',
    'The animation frame stops when the needles are still and have cooled.',
    'The canvas is hidden from screen readers.',
  ],
  related: ['filings', 'dissolve-and-reform', 'weight-by-distance'],
};
