import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'pull-cord',
  name: 'Pull cord',
  exported: 'PullCord',
  group: 'Buttons and switches',
  sentence: 'A light switch on a string. Pull until it clicks, and the lamp goes on or off.',
  how: 'The cord is a chain of fifteen points that may come closer to each other but not further apart. Your hand moves the last one. Once the cord is straight it can only stretch, and when it has stretched far enough the switch inside the lamp clicks. Then it has to go slack again before it can click a second time. Let go, and the cord jumps up and swings until it has had enough.',
  behaviours: ['pull until it clicks', 'the cord stretches', 'swings when you let go', 'lights what is under it'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { PullCord } from '@/components/pull-cord';

<PullCord label="Night" on={!night} onChange={(on) => setNight(!on)} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the switch for screen readers. Required.' },
    { name: 'on', type: 'boolean', does: 'Whether the lamp is lit, when you control it.' },
    { name: 'start', type: 'boolean', standard: 'true', does: 'Lit or not to begin with, when you do not.' },
    { name: 'onChange', type: '(on: boolean) => void', does: 'Runs at the click.' },
    { name: 'sound', type: 'boolean', standard: 'false', does: 'Makes the click. Browsers allow it only after the first press on the page.' },
    { name: 'width', type: 'number', standard: '290', does: 'The widest it gets, in pixels. It shrinks with its parent.' },
    { name: 'cord', type: 'number', standard: '214', does: 'Length of the cord, in pixels.' },
    { name: 'stretch', type: 'number', standard: '30', does: 'How far you have to stretch it before it clicks, in pixels.' },
    { name: 'swing', type: 'number', standard: '24', does: 'How much the air holds it back. Less, and it swings for longer.' },
    { name: 'glow', type: 'number', standard: '90', does: 'How far the light reaches, in pixels.' },
    { name: 'ref', type: '{ pull(), push(by), at(), shine(from, lift?) }', does: 'Pulls it, gives it a push, says where the wooden end is, and moves the light in the room.' },
  ],
  options: [
    { prop: 'cord', name: 'Cord', react: 'cord = ', html: 'const cord = ', min: 90, max: 230, step: 5, unit: 'px' },
    { prop: 'stretch', name: 'Stretch', react: 'stretch = ', html: 'const stretch = ', min: 8, max: 40, step: 1, unit: 'px' },
    { prop: 'swing', name: 'Hold back', react: 'swing = ', html: 'const swing = ', min: 12, max: 120, step: 2 },
    { prop: 'glow', name: 'Glow', react: 'glow = ', html: 'const glow = ', min: 20, max: 160, step: 5, unit: 'px' },
  ],
  traced: '.cord-pull',
  parts: [
    {
      name: 'Cord',
      selector: '.cord-pull',
      react: ['className="cord-pull"', 'if (held && armed && taut > stretch) flip();', '.cord-pull {'],
      html: ['class="cord-pull"', 'if (held && armed && taut > stretch) flip();', '.cord-pull {'],
    },
    {
      name: 'Lamp',
      selector: '.cord canvas',
      react: ['<canvas aria-hidden="true" />', 'const shade = lathe(', '.cord canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'const shade = lathe(', '.cord canvas {'],
    },
  ],
  keys: [{ press: 'Enter or Space', does: 'Pulls the cord' }],
  calm: 'With reduced motion on, a press switches the light at once and the cord hangs still.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer, removes its listeners and gives its shapes back to the graphics card.',
  mustNotBreak: [
    'It is a real switch with a name and a state.',
    'A short tug that does not reach the click changes nothing.',
    'It clicks once for each pull.',
    'Parts like this one share a single WebGL canvas on a page.',
    'At rest it asks for no frames.',
  ],
  related: ['polarity-switch', 'bell', 'tape-measure'],
};
