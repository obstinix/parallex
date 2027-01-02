import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'buttoned-flap',
  name: 'Buttoned flap',
  exported: 'ButtonedFlap',
  group: 'Cloth',
  sentence: 'A disclosure that you unbutton. The button goes through its hole on edge, and the flap falls open by its own weight.',
  how: 'The flap is fourteen strips, each hinged to the one below it. Seen from the side they are a chain: it has weight, it does not like to bend, and it cannot go through the wall. Let go of its upper end, and it tips over, swings and comes to rest, never quite the same way twice. Shutting it, a hand you do not see takes that end back up. The button never moves from its place. It only turns on edge, and while it is as thin as the hole, it changes sides.',
  behaviours: ['opens and shuts', 'falls by its weight', 'can turn back halfway', 'shows its lining'],
  inputs: ['keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { ButtonedFlap } from '@/components/buttoned-flap';

<ButtonedFlap label="Washing instructions">
  <p>Cold, please.</p>
</ButtonedFlap>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the button for screen readers. Required.' },
    { name: 'children', type: 'ReactNode', does: 'What is behind the flap. Required.' },
    { name: 'open', type: 'boolean', does: 'Opens it from outside. Leave it out to let the flap keep its own.' },
    { name: 'defaultOpen', type: 'boolean', standard: 'false', does: 'Whether it is open at first.' },
    { name: 'onOpenChange', type: '(open: boolean) => void', does: 'Runs when the button is pressed.' },
    { name: 'height', type: 'number', standard: '250', does: 'Height of the flap, in pixels. Open, it hangs as far below.' },
    { name: 'weight', type: 'number', standard: '27', does: 'How heavy the cloth is.' },
    { name: 'stiff', type: 'number', standard: '44', does: 'How little it bends, in percent.' },
    { name: 'air', type: 'number', standard: '6', does: 'How much the air slows it down.' },
    { name: 'through', type: 'number', standard: '430', does: 'How long the button needs to get through its hole, in milliseconds.' },
  ],
  options: [
    { prop: 'weight', name: 'Weight', react: 'weight = ', html: 'const weight = ', min: 4, max: 90, step: 1 },
    { prop: 'stiff', name: 'Stiff', react: 'stiff = ', html: 'const stiff = ', min: 0, max: 100, step: 2, unit: '%' },
    { prop: 'air', name: 'Air', react: 'air = ', html: 'const air = ', min: 3, max: 30, step: 1 },
    { prop: 'through', name: 'Through the hole', react: 'through = ', html: 'const through = ', min: 120, max: 1600, step: 10, unit: 'ms' },
  ],
  traced: '.flap-button',
  parts: [
    {
      name: 'Button',
      selector: '.flap-button',
      react: ['<button className="flap-button"', 'const tilt = Math.sin(Math.PI * slip);', '.flap-button {'],
      html: ['<button class="flap-button"', 'const tilt = Math.sin(Math.PI * slip);', '.flap-button {'],
    },
    {
      name: 'Flap',
      selector: '.flap-cloth',
      react: ['<div className="flap-cloth" aria-hidden="true" />', 'strip.style.transform = ', '.flap-strip {'],
      html: ['<div class="flap-cloth" aria-hidden="true"></div>', 'strip.style.transform = ', '.flap-strip {'],
    },
    {
      name: 'Behind it',
      selector: '.flap-behind',
      react: ['<div className="flap-behind"', '.flap-behind {'],
      html: ['<div class="flap-behind"', '.flap-behind {'],
    },
  ],
  keys: [{ press: 'Enter or Space', does: 'Opens and shuts it' }],
  calm: 'With reduced motion on, the flap is open or shut at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer and takes its strips away.',
  mustNotBreak: [
    'The button is a real button that says whether the flap is open.',
    'What is behind it cannot be focused or read while it is shut.',
    'Open, the flap hangs over what is below it. Leave it that much room.',
    'Pressing halfway turns it back from where it is.',
    'At rest it asks for no frames.',
  ],
  related: ['accordion', 'fold', 'pocket'],
};
