import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'letter-scale',
  name: 'Letter scale',
  exported: 'LetterScale',
  group: 'Forms and numbers',
  sentence: 'A number field you press like a balance. Push the pan down for more, lift it for less, or put the small weights on.',
  how: 'The number is a weight, and the needle only follows it. Needle and pan each hang on a spring of their own, so the needle swings past the number and comes back to it, and the pan sinks a little more with every gram. A small weight that lands brings its own push along. The value is right at once. Only the needle takes its time.',
  behaviours: ['press for more, lift for less', 'the needle overshoots and settles', 'takes small weights', 'sinks under load'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { LetterScale } from '@/components/letter-scale';

<LetterScale label="Weight of the parcel" start={20} weights={[5, 10, 20]} onChange={(grams) => console.log(grams)} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the field for screen readers. Required.' },
    { name: 'value', type: 'number', does: 'Puts this weight on whenever it changes.' },
    { name: 'start', type: 'number', standard: '20', does: 'The weight to begin with, when you do not control the value.' },
    { name: 'weights', type: 'number[]', standard: '[5, 10, 20]', does: 'The small weights that stand in front, in grams.' },
    { name: 'onChange', type: '(grams: number) => void', does: 'Runs with each new whole number.' },
    { name: 'sound', type: 'boolean', standard: 'false', does: 'A weight rings on the brass. Browsers allow it only after the first press on the page.' },
    { name: 'width', type: 'number', standard: '340', does: 'The widest it gets, in pixels. It shrinks with its parent.' },
    { name: 'most', type: 'number', standard: '100', does: 'The last number on the dial.' },
    { name: 'lively', type: 'number', standard: '46', does: 'How quickly the needle swings.' },
    { name: 'settle', type: 'number', standard: '3.4', does: 'How soon the needle calms down.' },
    { name: 'give', type: 'number', standard: '26', does: 'How far the pan can be pushed, in pixels.' },
    { name: 'ref', type: '{ go(to), load(grams, push?), dip(), shine(lamp, lift?) }', does: 'Sets the weight, lays something on the pan for a while, says how far the pan is down, and moves the light.' },
  ],
  options: [
    { prop: 'most', name: 'Dial to', react: 'most = ', html: 'const most = ', min: 50, max: 500, step: 50, unit: 'g' },
    { prop: 'lively', name: 'Lively', react: 'lively = ', html: 'const lively = ', min: 10, max: 260, step: 2 },
    { prop: 'settle', name: 'Settle', react: 'settle = ', html: 'const settle = ', min: 0.6, max: 20, step: 0.2 },
    { prop: 'give', name: 'Give', react: 'give = ', html: 'const give = ', min: 8, max: 44, step: 1, unit: 'px' },
  ],
  traced: '.scale-pan',
  parts: [
    {
      name: 'Pan',
      selector: '.scale-pan',
      react: ['className="scale-pan"', 'pan.style.translate =', '.scale-pan {'],
      html: ['class="scale-pan"', 'pan.style.translate =', '.scale-pan {'],
    },
    {
      name: 'Weights',
      selector: '.scale-weight',
      react: ['className="scale-weight"', 'load.on = !load.on;', '.scale-weight {'],
      html: ['class="scale-weight"', 'load.on = !load.on;', '.scale-weight {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'One gram more or less' },
    { press: 'Page Up and Page Down', does: 'Ten at a time' },
    { press: 'Home and End', does: 'Empty, or full' },
    { press: 'Enter or Space on a weight', does: 'Puts it on or takes it off' },
  ],
  calm: 'With reduced motion on, the needle points at the new number at once. Nothing swings or hops.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer, removes its listeners and gives its shapes back to the graphics card.',
  mustNotBreak: [
    'The pan is a real number field with a name and a value.',
    'The value changes at once. Only the needle is late.',
    'Each small weight is a button that says whether it is on.',
    'Parts like this one share a single WebGL canvas on a page.',
    'At rest it asks for no frames.',
  ],
  related: ['tape-measure', 'number-scrubber', 'one-time-code'],
};
