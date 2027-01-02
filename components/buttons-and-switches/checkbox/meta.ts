import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'checkbox',
  name: 'Checkbox',
  exported: 'Checkbox',
  group: 'Buttons and switches',
  sentence: 'A checkbox ticked by hand. No two ticks are the same, and unticking rubs the old one out, almost.',
  how: 'A tick is a line from left to right that goes down, turns and goes up. Every time, its three points land a little elsewhere, the pen presses hardest in the turn, and the line gets thin where the hand is fast. Because it never goes back to the left, rubbing it out is easy: an eraser moves from left to right, and what it has passed is gone. What was there stays behind as a faint trace, and the last three are kept.',
  behaviours: ['draws itself', 'a little different each time', 'rubs out and leaves a trace', 'half ticked'],
  inputs: ['keyboard', 'pointer'],
  dependencies: [],
  demo: {},
  usage: `import { Checkbox } from '@/components/checkbox';

<Checkbox name="news" onCheckedChange={(checked) => console.log(checked)}>
  Tell me when it is done
</Checkbox>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'The label beside it. Required.' },
    { name: 'checked', type: 'boolean', does: 'Ticks it from outside. Leave it out to let it keep its own.' },
    { name: 'defaultChecked', type: 'boolean', standard: 'false', does: 'Whether it is ticked at first.' },
    { name: 'onCheckedChange', type: '(checked: boolean) => void', does: 'Runs when it is ticked or unticked.' },
    { name: 'mixed', type: 'boolean', standard: 'false', does: 'Draws a line and not a tick, for a group that is partly ticked.' },
    { name: 'name', type: 'string', does: 'Its name in a form.' },
    { name: 'disabled', type: 'boolean', does: 'Turns it off.' },
    { name: 'size', type: 'number', standard: '38', does: 'Width of the box, in pixels.' },
    { name: 'pace', type: 'number', standard: '300', does: 'How long a tick takes, in milliseconds.' },
    { name: 'wobble', type: 'number', standard: '34', does: 'How much one tick differs from the next, in percent.' },
    { name: 'trace', type: 'number', standard: '16', does: 'How much of a rubbed-out tick stays, in percent.' },
  ],
  options: [
    { prop: 'size', name: 'Size', react: 'size = ', html: 'const size = ', min: 20, max: 54, step: 1, unit: 'px' },
    { prop: 'pace', name: 'Pace', react: 'pace = ', html: 'const pace = ', min: 80, max: 2400, step: 20, unit: 'ms' },
    { prop: 'wobble', name: 'Wobble', react: 'wobble = ', html: 'const wobble = ', min: 0, max: 130, step: 2, unit: '%' },
    { prop: 'trace', name: 'Trace', react: 'trace = ', html: 'const trace = ', min: 0, max: 70, step: 2, unit: '%' },
  ],
  traced: '.check svg',
  parts: [
    {
      name: 'Tick',
      selector: '.check-ink',
      react: ['<path className="check-ink" />', 'function write(kind: Mark): Dot[] {', '.check-ink,'],
      html: ['<path class="check-ink"/>', 'function write(kind) {', '.check-ink,'],
    },
    {
      name: 'Box',
      selector: '.check rect',
      react: ['<rect x="2" y="2" width="36" height="36" rx="9" />', '.check rect {'],
      html: ['<rect x="2" y="2" width="36" height="36" rx="9"/>', '.check rect {'],
    },
  ],
  keys: [{ press: 'Space', does: 'Ticks and unticks it' }],
  calm: 'With reduced motion on, the tick is there at once, and gone at once.',
  cleanUp: 'On unmount it cancels its animation frame.',
  mustNotBreak: [
    'It is a real checkbox, so it works in a form, with a label and with the keyboard.',
    'The state changes at once. The drawing follows.',
    'Ticking again while it is being rubbed out keeps the tick.',
    'It takes its colours from --box, --ink and --edge.',
    'At rest it asks for no frames.',
  ],
  related: ['polarity-switch', 'rating', 'copy-with-proof'],
};
