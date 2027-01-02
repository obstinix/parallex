import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'tape-measure',
  name: 'Tape measure',
  exported: 'TapeMeasure',
  group: 'Forms and numbers',
  sentence: 'A slider you pull out of its case. Lock it and it stays. Unlock it and it whips back in and rattles.',
  how: 'The value is the length of tape outside the case, in centimetres, and the hook is the handle. The tape sags by its own weight, so a long one hangs lower. Inside sits a spring that always pulls. While the lock is on, the tape stays where you leave it. Without the lock the spring wins: the tape runs in faster and faster, the hook hits the case, and the case shakes until the energy is gone.',
  behaviours: ['pull the hook', 'locks', 'whips back', 'sags', 'rattles in its case'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { TapeMeasure } from '@/components/tape-measure';

<TapeMeasure label="Width of the shelf" start={24} longest={60} onChange={(cm) => console.log(cm)} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the slider for screen readers. Required.' },
    { name: 'value', type: 'number', does: 'Runs the tape out to this length whenever it changes.' },
    { name: 'start', type: 'number', standard: '40', does: 'How much is out to begin with, when you do not control the value.' },
    { name: 'unit', type: 'string', standard: "'cm'", does: 'The word after the number, for screen readers.' },
    { name: 'onChange', type: '(value: number) => void', does: 'Runs with each new whole number, also while the tape runs in.' },
    { name: 'sound', type: 'boolean', standard: 'false', does: 'Clicks and the knock of the hook. Browsers allow it only after the first press on the page.' },
    { name: 'width', type: 'number', standard: '470', does: 'The widest it gets, in pixels. It shrinks with its parent.' },
    { name: 'longest', type: 'number', standard: '60', does: 'How much tape there is.' },
    { name: 'spring', type: 'number', standard: '190', does: 'How hard the spring pulls it in.' },
    { name: 'sag', type: 'number', standard: '24', does: 'How low a long tape hangs in the middle, in pixels.' },
    { name: 'rattle', type: 'number', standard: '6', does: 'How far the case shakes when the hook hits it, in pixels.' },
    { name: 'ref', type: '{ go(to), load(marbles), lock(on), edge(share), shine(lamp, lift?) }', does: 'Runs it to a length, lays small weights on the tape, locks it or lets it run in, says where its upper edge is, and moves the light.' },
  ],
  options: [
    { prop: 'longest', name: 'Length', react: 'longest = ', html: 'const longest = ', min: 20, max: 60, step: 5, unit: 'cm' },
    { prop: 'spring', name: 'Spring', react: 'spring = ', html: 'const spring = ', min: 40, max: 700, step: 10 },
    { prop: 'sag', name: 'Sag', react: 'sag = ', html: 'const sag = ', min: 3, max: 46, step: 1, unit: 'px' },
    { prop: 'rattle', name: 'Rattle', react: 'rattle = ', html: 'const rattle = ', min: 3, max: 24, step: 1, unit: 'px' },
  ],
  traced: '.tape-hook',
  parts: [
    {
      name: 'Hook',
      selector: '.tape-hook',
      react: ['className="tape-hook"', 'hook.style.translate =', '.tape-hook {'],
      html: ['class="tape-hook"', 'hook.style.translate =', '.tape-hook {'],
    },
    {
      name: 'Lock',
      selector: '.tape-lock',
      react: ['className="tape-lock"', 'function latch(', '.tape-lock {'],
      html: ['class="tape-lock"', 'function latch(', '.tape-lock {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'One centimetre more or less' },
    { press: 'Page Up and Page Down', does: 'Ten at a time' },
    { press: 'Home and End', does: 'All the way in, or all the way out' },
    { press: 'Enter or Space on the lock', does: 'Holds the tape or lets it run in' },
  ],
  calm: 'With reduced motion on, the tape is at its new length at once. It does not whip, swing or rattle.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer, removes its listeners and gives its shapes back to the graphics card.',
  mustNotBreak: [
    'The hook is a real slider with a name and a value.',
    'The hook stays under the hand.',
    'The lock is a button that says whether it is on.',
    'Parts like this one share a single WebGL canvas on a page.',
    'At rest it asks for no frames.',
  ],
  related: ['number-scrubber', 'volume', 'dial'],
};
