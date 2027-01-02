import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'typewriter',
  name: 'Typewriter with rhythm',
  exported: 'Typewriter',
  group: 'Text',
  sentence: 'The letters land in one spot and the paper moves, as it does in the machine. The rhythm is that of two hands on real keys.',
  how: 'Before each letter it works out how far the finger has to travel on a keyboard. Two keys under the same hand take longer than one under each, a capital needs the shift key, and after a full stop there is a breath. Every letter has its own small fault, always the same one, as if its type were worn.',
  behaviours: ['types text', 'human rhythm', 'carriage return', 'can be cut short'],
  inputs: ['pointer', 'keyboard', 'time'],
  dependencies: [],
  demo: {},
  usage: `import { Typewriter } from '@/components/typewriter';

<Typewriter text={'Dear Mr Pike,\\nthe watch loses four minutes a day.'} />`,
  props: [
    { name: 'text', type: 'string', does: 'What is typed. Break the lines yourself. Required.' },
    { name: 'again', type: 'string', standard: "'Type it again'", does: 'What the button says when nothing is being typed.' },
    { name: 'pace', type: 'number', standard: '92', does: 'Time for one key under the finger, in milliseconds.' },
    { name: 'reach', type: 'number', standard: '11', does: 'Extra time for each key of distance, in milliseconds.' },
    { name: 'breath', type: 'number', standard: '360', does: 'Pause after a sentence, in milliseconds.' },
    { name: 'worn', type: 'number', standard: '0.8', does: 'How worn the type is, from 0 to 1.' },
  ],
  options: [
    { prop: 'pace', name: 'Pace', react: 'pace = ', html: 'const pace = ', min: 15, max: 400, step: 1, unit: 'ms' },
    { prop: 'reach', name: 'Reach', react: 'reach = ', html: 'const reach = ', min: 3, max: 60, step: 1, unit: 'ms' },
    { prop: 'breath', name: 'Breath', react: 'breath = ', html: 'const breath = ', min: 20, max: 1500, step: 10, unit: 'ms' },
  ],
  traced: '.typed-paper',
  parts: [
    {
      name: 'Paper',
      selector: '.typed-paper',
      react: ['<div className="typed-paper">', 'const pull = back || !typing ? 90 : 2600;', '.typed-paper {'],
      html: ['<div class="typed-paper"></div>', 'const pull = back || !typing ? 90 : 2600;', '.typed-paper {'],
    },
    {
      name: 'Type bar',
      selector: '.typed-guide',
      react: ['<i className="typed-bar" />', 'bar.style.transform =', '.typed-bar {'],
      html: ['<i class="typed-bar"></i>', 'bar.style.transform =', '.typed-bar {'],
    },
    {
      name: 'Rhythm',
      selector: '.typed-window',
      react: ['const sameHand = from.x < 5 === to.x < 5;', 'wait += Math.hypot(from.x - to.x, from.y - to.y) * reach'],
      html: ['const sameHand = from.x < 5 === to.x < 5;', 'wait += Math.hypot(from.x - to.x, from.y - to.y) * reach'],
    },
  ],
  keys: [{ press: 'Space or Enter on the button', does: 'Types it again, or finishes it at once' }],
  calm: 'With reduced motion on, the whole text is there and nothing is typed.',
  cleanUp: 'On unmount it cancels its animation frame and disconnects its ResizeObserver.',
  mustNotBreak: [
    'The text is there from the start, also without the script. Typing happens when it is asked for.',
    'Screen readers get the whole text at once and never letter by letter.',
    'It can be cut short at any time.',
    'Nothing around it moves while it types.',
  ],
  related: ['split-and-settle', 'highlight-by-reading', 'scramble'],
};
