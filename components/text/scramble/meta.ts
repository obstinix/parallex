import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'scramble',
  name: 'Scramble',
  exported: 'Scramble',
  group: 'Text',
  sentence: 'No random letters. The word already holds the other one, and its letters only have to change places.',
  how: 'Both words are laid out, unseen, so the browser says where each letter belongs. Every letter then looks for the nearest place that wants it. Letters on their way right pass above and letters on their way left pass below, so that they do not run into each other. Each is on its own spring.',
  behaviours: ['letters trade places', 'anagram', 'answers the pointer', 'can turn back'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Scramble } from '@/components/scramble';

<Scramble words={['listen', 'silent']} />`,
  props: [
    { name: 'words', type: 'string[]', does: 'Words made of exactly the same letters. The second one shows under the pointer. A press or a key goes through all of them. Required.' },
    { name: 'stiffness', type: 'number', standard: '130', does: 'How hard a letter is pulled to its new place.' },
    { name: 'damping', type: 'number', standard: '15', does: 'How soon it settles.' },
    { name: 'hop', type: 'number', standard: '10', does: 'How far letters swing out as they pass each other.' },
    { name: 'apart', type: 'number', standard: '0.018', does: 'How long a letter waits for each letter-width it has to go, in seconds.' },
  ],
  options: [
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 10, max: 600, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 60, step: 1 },
    { prop: 'hop', name: 'Hop', react: 'hop = ', html: 'const hop = ', min: 0.5, max: 30, step: 0.5 },
    { prop: 'apart', name: 'Apart', react: 'apart = ', html: 'const apart = ', min: 0.005, max: 0.2, step: 0.001, unit: 's' },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.scramble-letters span:nth-child(3)',
  parts: [
    {
      name: 'Letters',
      selector: '.scramble-letters span',
      react: ['<span className="scramble-letters" aria-hidden="true">', 'letter.kick = Math.abs(far) < 2 ? 0 :', '.scramble-letters span {'],
      html: ['<span class="scramble-letters" aria-hidden="true">', 'letter.kick = Math.abs(far) < 2 ? 0 :', '.scramble-letters span {'],
    },
    {
      name: 'Places',
      selector: '.scramble',
      react: ['className="scramble-ghost"', 'const same = free.filter((letter) => letter.sign === place.sign);', '.scramble-ghost {'],
      html: ['class="scramble-ghost"', 'const same = free.filter((letter) => letter.sign === place.sign);', '.scramble-ghost {'],
    },
  ],
  keys: [{ press: 'Space or Enter', does: 'Spells the next word' }],
  calm: 'With reduced motion on, the other word is there at once.',
  cleanUp: 'On unmount it cancels its animation frame and disconnects its ResizeObserver.',
  mustNotBreak: [
    'Screen readers hear whole words, never letters.',
    'It keeps the width of the longest word, so nothing beside it moves.',
    'Leaving halfway turns every letter back from where it is.',
    'On a touch screen a tap changes the word.',
    'All words must use the same letters, spaces included.',
  ],
  related: ['split-and-settle', 'morphing-word', 'weight-by-distance'],
};
