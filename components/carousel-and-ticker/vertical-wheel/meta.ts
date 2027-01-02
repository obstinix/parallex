import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'vertical-wheel',
  name: 'Vertical wheel',
  exported: 'VerticalWheel',
  group: 'Carousel and ticker',
  sentence: 'A wheel of numbers with weight. Flick it, and it runs, slows and drops into the nearest notch.',
  how: 'While it is fast the wheel only knows friction. Once it is slow enough it picks the notch it would just reach, and a spring takes over, so it never stops between two and never jumps back. The rows sit on a real cylinder in CSS 3D, and the list has no end: after 23 comes 00.',
  behaviours: ['can be flicked', 'drops into a notch', 'goes round for ever', '3D'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { VerticalWheel } from '@/components/vertical-wheel';

<VerticalWheel label="Hour" options={['05', '06', '07']} start={1} onPick={(index) => setHour(index)} />`,
  props: [
    { name: 'label', type: 'string', does: 'Says what is being set. Required.' },
    { name: 'options', type: 'string[]', does: 'The rows, in order. At least twelve, or you see the same one twice. Required.' },
    { name: 'start', type: 'number', standard: '0', does: 'The row in front at first, counted from 0.' },
    { name: 'onPick', type: '(index: number) => void', does: 'Runs whenever another row is in front, also while it is turning.' },
    { name: 'row', type: 'number', standard: '52', does: 'Height of a row, in pixels.' },
    { name: 'curve', type: 'number', standard: '19', does: 'Angle between two rows, in degrees. Larger makes a smaller wheel.' },
    { name: 'friction', type: 'number', standard: '2.6', does: 'How soon a flick runs out.' },
    { name: 'stiffness', type: 'number', standard: '190', does: 'How hard a notch pulls.' },
    { name: 'damping', type: 'number', standard: '22', does: 'How soon it lies still in the notch.' },
  ],
  options: [
    { prop: 'curve', name: 'Curve', react: 'curve = ', html: 'const curve = ', min: 5, max: 40, step: 1, unit: '°' },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.3, max: 12, step: 0.1 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.wheel span:nth-of-type(8)',
  parts: [
    {
      name: 'Wheel',
      selector: '.wheel',
      react: ['className="wheel"', 'if (Math.abs(speed) < 2.4) goal = Math.round(place + speed * 0.1);', '.wheel {'],
      html: ['class="wheel"', 'if (Math.abs(speed) < 2.4) goal = Math.round(place + speed * 0.1);', '.wheel {'],
    },
    {
      name: 'Rows',
      selector: '.wheel span',
      react: ['<span key={option} aria-hidden="true">{option}</span>', 'const round = row / (2 * Math.tan((curve * Math.PI) / 360));', '.wheel span {'],
      html: ['<span aria-hidden="true">${option}</span>', 'const round = row / (2 * Math.tan((curve * Math.PI) / 360));', '.wheel span {'],
    },
  ],
  keys: [
    { press: 'Arrow up and down', does: 'Go one up or down' },
    { press: 'Page up and Page down', does: 'Go five up or down' },
    { press: 'Home and End', does: 'Go to the first or the last' },
  ],
  calm: 'With reduced motion on, it stops where you let go, and keys change it at once.',
  cleanUp: 'On unmount it cancels its animation frame and removes its listeners.',
  mustNotBreak: [
    'It is a spin button with a value that is read out.',
    'A tap on a row brings that row to the front. Flicking is not needed.',
    'The mouse wheel is left to the page.',
    'It always rests exactly on a row.',
    'It takes its font, size and colour from where you put it.',
  ],
  related: ['dial', 'rolling-number', 'coupled-carousel'],
};
