import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'zip',
  name: 'Zip',
  exported: 'Zip',
  group: 'Cloth',
  sentence: 'A slider that parts two panels tooth by tooth. The cloth falls open behind it, and it stops where you let go.',
  how: 'There is one number: how far the slider has come. Everything ahead of it is shut. Behind it, each of forty-eight points along the edge is pulled outwards on a spring of its own, further the longer ago the slider passed. That is why the cloth opens late, swings, and settles, while the slider itself stays exactly under your finger.',
  behaviours: ['drag to open', 'stops where you let go', 'swings', 'covers what is behind it', 'can lie on its side'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Zip } from '@/components/zip';

<div style={{ height: 480 }}>
  <Zip label="Open the menu" lying onValueChange={(open) => console.log(open)}>
    <YourContent />
  </Zip>
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the slider for screen readers. Required.' },
    { name: 'children', type: 'ReactNode', does: 'What is behind it.' },
    { name: 'value', type: 'number', does: 'Opens it from outside, from 0 to 100. Leave it out to let the zip keep its own.' },
    { name: 'defaultValue', type: 'number', standard: '0', does: 'How far it is open at first.' },
    { name: 'onValueChange', type: '(value: number) => void', does: 'Runs while it is being pulled.' },
    { name: 'lying', type: 'boolean', standard: 'false', does: 'Runs from left to right and not from top to bottom.' },
    { name: 'spread', type: 'number', standard: '46', does: 'How far each panel goes aside, in percent of the room.' },
    { name: 'tooth', type: 'number', standard: '9', does: 'Distance from tooth to tooth, in pixels.' },
    { name: 'flow', type: 'number', standard: '62', does: 'How long the cloth stays narrow behind the slider, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '150', does: 'How hard the cloth is pulled aside.' },
    { name: 'damping', type: 'number', standard: '13', does: 'How soon it stops swinging.' },
  ],
  options: [
    { prop: 'spread', name: 'Spread', react: 'spread = ', html: 'const spread = ', min: 8, max: 50, step: 1, unit: '%' },
    { prop: 'tooth', name: 'Teeth', react: 'tooth = ', html: 'const tooth = ', min: 6, max: 26, step: 1, unit: 'px' },
    { prop: 'flow', name: 'Flow', react: 'flow = ', html: 'const flow = ', min: 10, max: 200, step: 2, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 500, step: 5 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 50, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.zip-slider',
  parts: [
    {
      name: 'Slider',
      selector: '.zip-slider',
      react: ['className="zip-slider"', "slider.style.setProperty('--at'", '.zip-slider {'],
      html: ['<div class="zip-slider"', "slider.style.setProperty('--at'", '.zip-slider {'],
    },
    {
      name: 'Cloth',
      selector: '.zip canvas',
      react: ['<canvas aria-hidden="true" />', 'wide[index] = wide[index]! + pace[index]! * seconds;', '.zip canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'wide[index] = wide[index] + pace[index] * seconds;', '.zip canvas {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Five percent further, or back' },
    { press: 'Page Up and Page Down', does: 'Twenty percent' },
    { press: 'Home and End', does: 'Shut and open' },
  ],
  calm: 'With reduced motion on, the cloth stands still where the slider is. Nothing swings.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer and removes its listeners.',
  mustNotBreak: [
    'The parent needs a height. The zip fills it.',
    'The slider stays under the finger and never jumps to it.',
    'What is behind it cannot be focused while the zip is shut.',
    'It is a slider to assistive technology, with a direction and a value in words.',
    'The page does not scroll while the slider is held.',
  ],
  related: ['tearing-cloth', 'opening-mask', 'running-stitch'],
};
