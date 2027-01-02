import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'iron-on-patch',
  name: 'Iron-on patch',
  exported: 'IronOnPatch',
  group: 'Cloth',
  sentence: 'Lay a label on a shirt and hold it down until it sticks. From then on it goes along with every fold. Peel it off from a corner.',
  how: 'The shirt is a field of heights, and your hand pushes a fold ahead of itself through that field. A loose patch does not care. It lies flat and throws a shadow. While you hold it, the heat spreads from your finger, and every spot it reaches takes its height and its light from the shirt below. Peeling bends the patch around a cylinder that travels away from the corner. Once it has come most of the way, it lets go.',
  behaviours: ['hold to stick', 'follows the folds', 'peels from a corner', 'folds under your hand', 'drag to place'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { IronOnPatch } from '@/components/iron-on-patch';

<div style={{ height: 560 }}>
  <IronOnPatch
    label="Patch: do not iron"
    draw={(brush, width, height) => {
      brush.fillStyle = '#17284a';
      brush.fillRect(0, 0, width, height);
    }}
    onStick={(stuck) => console.log(stuck)}
  />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the patch for screen readers. Say what is on it. Required.' },
    { name: 'draw', type: '(brush, width, height) => void', does: 'Draws what is on the patch, on a canvas. The edge is sewn on afterwards. Required.' },
    { name: 'onStick', type: '(stuck: boolean) => void', does: 'Runs when it has stuck, and when it has come off.' },
    { name: 'width', type: 'number', standard: '250', does: 'Width of the patch, in pixels. It gets smaller by itself on a phone.' },
    { name: 'height', type: 'number', standard: '156', does: 'Height of the patch, in pixels.' },
    { name: 'hold', type: 'number', standard: '900', does: 'How long to hold it, in milliseconds.' },
    { name: 'folds', type: 'number', standard: '17', does: 'How deep the folds of the shirt are, in pixels.' },
    { name: 'curl', type: 'number', standard: '19', does: 'How wide the patch bends when it is peeled, in pixels.' },
    { name: 'give', type: 'number', standard: '46', does: 'How quickly the shirt goes back to its own folds.' },
    { name: 'damping', type: 'number', standard: '5', does: 'How soon the folds lie still.' },
  ],
  options: [
    { prop: 'hold', name: 'Hold', react: 'hold = ', html: 'const hold = ', min: 200, max: 4000, step: 50, unit: 'ms' },
    { prop: 'folds', name: 'Folds', react: 'folds = ', html: 'const folds = ', min: 0, max: 44, step: 1, unit: 'px' },
    { prop: 'curl', name: 'Curl', react: 'curl = ', html: 'const curl = ', min: 6, max: 44, step: 1, unit: 'px' },
    { prop: 'give', name: 'Give', react: 'give = ', html: 'const give = ', min: 6, max: 140, step: 2 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 2, max: 20, step: 1 },
  ],
  traced: '.patch button',
  parts: [
    {
      name: 'Patch',
      selector: '.patch button',
      react: ['<button type="button" aria-label={label} aria-pressed={stuck} />', 'heat = Math.max(0, Math.min(1, heat + ', '.patch button {'],
      html: ['<button type="button" aria-label="Patch: do not iron"', 'heat = Math.max(0, Math.min(1, heat + ', '.patch button {'],
    },
    {
      name: 'Shirt',
      selector: '.patch canvas',
      react: ['<canvas aria-hidden="true" />', 'vec3 base = cloth * ', '.patch canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'vec3 base = cloth * ', '.patch canvas {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Move the patch while it is loose' },
    { press: 'Enter or Space', does: 'Irons it on, or takes it off' },
  ],
  calm: 'With reduced motion on, the shirt lies still and nothing springs. Holding and peeling work as before.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer and removes its listeners.',
  mustNotBreak: [
    'The parent needs a height. The cloth fills it.',
    'The patch is a real button that says whether it is stuck.',
    'Letting go early leaves it loose.',
    'Let go of a corner halfway, and it lies down again.',
    'Without WebGL there is a flat shirt with a flat patch, and it still works.',
    'At rest it asks for no frames.',
  ],
  related: ['tearing-cloth', 'hold-to-confirm', 'pocket'],
};
