import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'filings',
  name: 'Filings',
  exported: 'Filings',
  group: 'Field',
  sentence: 'A sheet of iron filings over magnets you can move. Drag a pole, or press it to turn it over.',
  how: 'Nothing is simulated. The page remembers where the poles were for the last three quarters of a second, and each needle works out its direction from that memory, a little later than its neighbour. Heat is the difference between two moments of the same memory. All of it runs in the vertex shader, so ten thousand needles cost the script almost nothing.',
  behaviours: ['follows a dragged magnet', 'shows lines of force', 'reacts around controls', 'turns over on click'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: { label: 'Three magnets under a sheet of filings', height: '100vh' },
  usage: `import { Filings } from '@/components/filings';

<Filings
  label="Three magnets under a sheet of filings"
  poles={[
    { x: 0.28, y: 0.4, north: true },
    { x: 0.68, y: 0.3, north: false },
    { x: 0.56, y: 0.76, north: true },
  ]}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the sheet for screen readers. Required.' },
    { name: 'poles', type: '{ x: number; y: number; north: boolean }[]', does: 'Up to six magnets, placed from 0 to 1 across and down. Required.' },
    { name: 'height', type: 'number | string', standard: '420', does: 'Height of the sheet, in pixels or as any CSS length. It always fills the width.' },
    { name: 'spacing', type: 'number', standard: '8', does: 'Distance between needles, in pixels. Smaller means more of them.' },
    { name: 'needle', type: 'number', standard: '8', does: 'Half the length of a needle close to a pole, in pixels.' },
    { name: 'lag', type: 'number', standard: '0.5', does: 'How far behind the slowest needle may fall, from 0 to 1.' },
    { name: 'pull', type: 'number', standard: '90', does: 'Strength of each pole.' },
  ],
  options: [
    { prop: 'spacing', name: 'Spacing', react: 'spacing = ', html: 'const spacing = ', min: 5, max: 20, step: 0.5, unit: 'px' },
    { prop: 'needle', name: 'Needle', react: 'needle = ', html: 'const needle = ', min: 3, max: 20, step: 0.5, unit: 'px' },
    { prop: 'lag', name: 'Lag', react: 'lag = ', html: 'const lag = ', min: 0, max: 1, step: 0.05 },
    { prop: 'pull', name: 'Pull', react: 'pull = ', html: 'const pull = ', min: 20, max: 220, step: 5 },
  ],
  traced: '.filings-pole',
  parts: [
    {
      name: 'Pole',
      selector: '.filings-pole',
      react: ['className="filings-pole"', 'pole.sign += (goal - pole.sign) * 0.16;', 'pole.button.style.transform =', '.filings-pole {'],
      html: ['<button type="button" class="filings-pole"', 'pole.sign += (goal - pole.sign) * 0.16;', 'pole.button.style.transform =', '.filings-pole {'],
    },
    {
      name: 'Needles',
      selector: '.filings-sheet',
      react: ['<canvas className="filings-sheet" aria-hidden="true" />', 'vec3 field = mix(near, next, fract(late));', 'float heat = clamp(turned * 1.5 * (0.25 + pull), 0.0, 1.0);', '.filings-sheet {'],
      html: ['<canvas class="filings-sheet" aria-hidden="true"></canvas>', 'vec3 field = mix(near, next, fract(late));', 'float heat = clamp(turned * 1.5 * (0.25 + pull), 0.0, 1.0);', '.filings-sheet {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Goes from pole to pole' },
    { press: 'Arrow keys', does: 'Move the pole, further with Shift' },
    { press: 'Space or Enter', does: 'Turns the pole over' },
  ],
  calm: 'With reduced motion on, needles take their new direction at once and never heat up. The sheet becomes a still drawing of wherever the poles are.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes every listener with one abort signal.',
  mustNotBreak: [
    'Each pole is a real button whose name says which pole it is and where.',
    'A drag follows the pointer one to one. A press without movement turns the pole over.',
    'The animation frame stops once the poles have been still for as long as the memory lasts.',
    'Without WebGL 2 the poles still work and the sheet stays empty.',
    'The canvas is hidden from screen readers.',
  ],
  related: ['words-in-filings', 'polarity-switch', 'heat-edge'],
};
