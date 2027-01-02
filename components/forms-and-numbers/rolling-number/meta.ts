import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'rolling-number',
  name: 'Rolling number',
  exported: 'RollingNumber',
  group: 'Forms and numbers',
  sentence: 'A counter with real drums. A wheel only turns while the one beside it goes from 9 to 0, so 39,999 to 40,000 moves them all at once.',
  how: 'One spring moves the number itself. The last drum shows it directly. Every other drum stands still until the drum on its right passes 9, and then the two turn together for that one step, as the gears in a water meter do. The digits sit on a real ten-sided drum in CSS 3D.',
  behaviours: ['counts up and down', 'mechanical carry', 'changes course midway', 'drums in 3D'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { RollingNumber } from '@/components/rolling-number';

<RollingNumber value={litres} label="litres" digits={5} decimals={1} />`,
  props: [
    { name: 'value', type: 'number', does: 'The number to show. Changing it rolls the drums. Not below 0. Required.' },
    { name: 'label', type: 'string', does: 'The unit, read out after the number. Required.' },
    { name: 'digits', type: 'number', standard: '5', does: 'How many drums stand before the decimals.' },
    { name: 'decimals', type: 'number', standard: '1', does: 'How many drums show decimals. They have their own colour.' },
    { name: 'stiffness', type: 'number', standard: '130', does: 'How hard the number is pulled to its new value.' },
    { name: 'damping', type: 'number', standard: '23', does: 'How soon it settles. Too small, and it runs past and comes back.' },
    { name: 'depth', type: 'number', standard: '3.2', does: 'How close you stand to the drums, in em. Smaller bends them more.' },
  ],
  options: [
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 5, max: 400, step: 5 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 60, step: 1 },
    { prop: 'depth', name: 'Depth', react: 'depth = ', html: 'const depth = ', min: 1.2, max: 20, step: 0.2, unit: 'em' },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.rolling-wheel:last-child b:nth-child(2)',
  parts: [
    {
      name: 'Carry',
      selector: '.rolling',
      react: ['const counted = place ? Math.floor(shown / 10 ** place) + Math.max(0, lower - 9) : shown;'],
      html: ['const counted = place ? Math.floor(shown / 10 ** place) + Math.max(0, lower - 9) : shown;'],
    },
    {
      name: 'Drum',
      selector: '.rolling-wheel',
      react: ['<span className="rolling-drum">', "drum.style.setProperty('--turn', lower.toFixed(4));", '.rolling-drum {'],
      html: ['class="rolling-drum"', "drum.style.setProperty('--turn', lower.toFixed(4));", '.rolling-drum {'],
    },
    {
      name: 'Decimals',
      selector: '.rolling-wheel[data-part]',
      react: ['data-part={index >= digits || undefined}', '.rolling-wheel[data-part] {'],
      html: ["index >= digits ? ' data-part' : ''", '.rolling-wheel[data-part] {'],
    },
  ],
  keys: [{ press: 'Space or Enter on your button', does: 'Changes the number' }],
  calm: 'With reduced motion on, the drums show the new number at once.',
  cleanUp: 'On unmount it cancels its animation frame.',
  mustNotBreak: [
    'Screen readers get the number as text, once for each change. The drums are hidden from them.',
    'A new value on the way changes the goal and keeps the speed.',
    'It counts backwards with the same carry.',
    'The size follows the font size, and nothing shifts while it rolls.',
  ],
  related: ['dial', 'volume', 'draggable-ticker'],
};
