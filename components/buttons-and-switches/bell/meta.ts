import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'bell',
  name: 'Bell',
  exported: 'Bell',
  group: 'Buttons and switches',
  sentence: 'A bell on a cord. Press it, or pull it aside and let go. It rings when the clapper meets the brass, as bells do.',
  how: 'It is two pendulums, one inside the other. A press pushes the bell. The clapper is lazier and stays behind, until the brass comes round and hits it. Only that meeting makes the sound and the waves, and the speed of it sets how loud. So a gentle pull rings once or not at all, and a good shove rings until it has had enough.',
  behaviours: ['swings', 'rings', 'drag and let go', 'announces something new', 'can make a sound'],
  inputs: ['drag', 'keyboard', 'time'],
  dependencies: [],
  demo: {},
  usage: `import { Bell } from '@/components/bell';

<Bell label={\`\${unread} new messages\`} count={unread} onRing={(power) => console.log(power)} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the button for screen readers. Required.' },
    { name: 'count', type: 'number', does: 'Rings by itself whenever this number goes up.' },
    { name: 'onRing', type: '(power: number) => void', does: 'Runs each time the clapper hits, with how hard, from 0 to 1.' },
    { name: 'sound', type: 'boolean', standard: 'false', does: 'Makes the tone. Browsers allow it only after the first press on the page.' },
    { name: 'cord', type: 'number', standard: '30', does: 'Length of the cord. Longer swings slower.' },
    { name: 'weight', type: 'number', standard: '21', does: 'How heavy it is. Heavier swings faster.' },
    { name: 'swing', type: 'number', standard: '9', does: 'How much it is held back. Less, and it swings for longer.' },
    { name: 'clapper', type: 'number', standard: '58', does: 'Length of the clapper. Longer hangs further behind.' },
    { name: 'pitch', type: 'number', standard: '830', does: 'The tone, in hertz.' },
    { name: 'ref', type: '{ ring(push?), at() }', does: 'Rings it from outside, and says how far it has swung, in radians.' },
  ],
  options: [
    { prop: 'cord', name: 'Cord', react: 'cord = ', html: 'const cord = ', min: 6, max: 60, step: 1, unit: 'px' },
    { prop: 'weight', name: 'Weight', react: 'weight = ', html: 'const weight = ', min: 4, max: 80, step: 1 },
    { prop: 'swing', name: 'Hold back', react: 'swing = ', html: 'const swing = ', min: 3, max: 40, step: 1 },
    { prop: 'clapper', name: 'Clapper', react: 'clapper = ', html: 'const clapper = ', min: 20, max: 160, step: 2 },
    { prop: 'pitch', name: 'Pitch', react: 'pitch = ', html: 'const pitch = ', min: 200, max: 2200, step: 10, unit: 'Hz' },
  ],
  traced: '.bell-body',
  parts: [
    {
      name: 'Bell',
      selector: '.bell-shell',
      react: ['<path className="bell-shell"', 'body.style.rotate = turn(-angle);', '.bell-shell {'],
      html: ['<path class="bell-shell"', 'body.style.rotate = turn(-angle);', '.bell-shell {'],
    },
    {
      name: 'Clapper',
      selector: '.bell-clapper circle',
      react: ['<g className="bell-clapper">', 'tongueAt += tongueSpeed * s;', '.bell-clapper {'],
      html: ['<g class="bell-clapper">', 'tongueAt += tongueSpeed * s;', '.bell-clapper {'],
    },
  ],
  keys: [{ press: 'Enter or Space', does: 'Rings it' }],
  calm: 'With reduced motion on, the bell hangs still. The waves show for a moment, and the sound is the same.',
  cleanUp: 'On unmount it cancels its animation frame, removes its listeners and closes its sound.',
  mustNotBreak: [
    'It is a real button with a name.',
    'Only the clapper makes it ring, never the press itself.',
    'The sound is off until you turn it on.',
    'Letting go after a pull is not a click.',
    'At rest it asks for no frames.',
  ],
  related: ['status-button', 'toast-stack', 'press-ring'],
};
