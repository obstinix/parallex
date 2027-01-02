import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'wax-seal',
  name: 'Wax seal',
  exported: 'WaxSeal',
  group: 'Buttons and switches',
  sentence: 'A submit button you hold down. The stamp squeezes the wax out to the sides, and no two seals are the same.',
  how: 'The stamp sinks the way a plate sinks into something thick: fast at first, then slower as the wax gets thin. What it pushes away has to go somewhere, so the edge runs out, and it runs further on some sides than on others. The stamp lands a little crooked and straightens as it sinks. Lift it too soon and only one side has the mark. After that the shine goes and the wax is hard.',
  behaviours: ['sinks slower the further it gets', 'wax runs out at the edge', 'a new shape every time', 'half a seal if you let go too soon', 'glossy, then dull'],
  inputs: ['pointer', 'time', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { WaxSeal } from '@/components/wax-seal';

<form onSubmit={send}>
  <WaxSeal label="Hold to send" submits />
</form>`,
  props: [
    { name: 'label', type: 'string', does: 'The words under the envelope. Required.' },
    { name: 'onSeal', type: '(whole: boolean) => void', does: 'Runs when the stamp is lifted. False means half a seal.' },
    { name: 'submits', type: 'boolean', standard: 'false', does: 'Sends the form it stands in once the seal is whole.' },
    { name: 'sound', type: 'boolean', standard: 'false', does: 'The stamp and the wax. Browsers allow it only after the first press on the page.' },
    { name: 'width', type: 'number', standard: '400', does: 'The widest it gets, in pixels. It shrinks with its parent.' },
    { name: 'hold', type: 'number', standard: '520', does: 'How long the stamp has to stay down, in milliseconds.' },
    { name: 'flow', type: 'number', standard: '46', does: 'How far the wax runs.' },
    { name: 'sets', type: 'number', standard: '2400', does: 'How long the wax stays glossy, in milliseconds.' },
    { name: 'lean', type: 'number', standard: '24', does: 'How crooked the stamp lands, in degrees.' },
    { name: 'ref', type: '{ press(), shine(lamp, lift?) }', does: 'Runs one whole press, and moves the light.' },
  ],
  options: [
    { prop: 'hold', name: 'Hold', react: 'hold = ', html: 'const hold = ', min: 150, max: 2000, step: 10, unit: 'ms' },
    { prop: 'flow', name: 'Wax', react: 'flow = ', html: 'const flow = ', min: 38, max: 58, step: 1 },
    { prop: 'sets', name: 'Sets in', react: 'sets = ', html: 'const sets = ', min: 400, max: 8000, step: 100, unit: 'ms' },
    { prop: 'lean', name: 'Crooked', react: 'lean = ', html: 'const lean = ', min: 4, max: 34, step: 1, unit: '°' },
  ],
  traced: '.wax',
  parts: [
    {
      name: 'Button',
      selector: '.wax',
      react: ['className="wax"', 'function begin() {', '.wax {'],
      html: ['class="wax"', 'function begin() {', '.wax {'],
    },
    {
      name: 'Wax',
      selector: '.wax canvas',
      react: ['<canvas aria-hidden="true" />', 'renew(wax, grid(', '.wax canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'renew(wax, grid(', '.wax canvas {'],
    },
  ],
  keys: [
    { press: 'Hold Space', does: 'Presses for as long as you hold it' },
    { press: 'Enter', does: 'Runs one whole press' },
  ],
  calm: 'With reduced motion on, the stamp is up or down. The mark still depends on how long you held it, and it is dull at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer, removes its listeners and gives its shapes back to the graphics card.',
  mustNotBreak: [
    'It is one real button with its words in view.',
    'Half a seal never sends the form.',
    'Enter and screen readers get a whole seal from one press.',
    'The wax keeps its shape after the stamp is gone.',
    'When the wax is dull it asks for no frames.',
  ],
  related: ['hold-to-confirm', 'status-button', 'split-action'],
};
