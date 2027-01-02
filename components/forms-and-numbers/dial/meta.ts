import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'dial',
  name: 'Dial',
  exported: 'Dial',
  group: 'Forms and numbers',
  sentence: 'A knob that turns with your hand and not with your wrist. Grab it anywhere, and it keeps the angle you took it at.',
  how: 'It follows the change in your bearing from its middle, not the bearing itself, so it never jumps when you grab it. While you hold it, the hand is exactly where you put it. When you let go, a spring takes it to the nearest step.',
  behaviours: ['turns', 'follows the pointer', 'snaps to steps', 'knob', 'sets a number'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Dial } from '@/components/dial';

<Dial label="Tempering oven" min={200} max={330} defaultValue={236} format={(value) => \`\${value} °C\`} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the dial for screen readers. Required.' },
    { name: 'min', type: 'number', standard: '0', does: 'Lowest value.' },
    { name: 'max', type: 'number', standard: '100', does: 'Highest value.' },
    { name: 'step', type: 'number', standard: '1', does: 'Distance between two values.' },
    { name: 'defaultValue', type: 'number', does: 'Where it starts. The lowest value if left out.' },
    { name: 'onValueChange', type: '(value: number) => void', does: 'Runs for each new value, also while it is being turned.' },
    { name: 'format', type: '(value: number) => string', does: 'Writes the value for the face and for screen readers.' },
    { name: 'children', type: '(value: number) => ReactNode', does: 'Draws the face, if the formatted value is not enough.' },
    { name: 'size', type: 'number | string', standard: '220', does: 'Width, in pixels or as any CSS length.' },
    { name: 'sweep', type: 'number', standard: '290', does: 'Degrees between the lowest and the highest value.' },
    { name: 'stiffness', type: 'number', standard: '260', does: 'How hard the hand is pulled to its step.' },
    { name: 'damping', type: 'number', standard: '24', does: 'How soon it stops swinging.' },
  ],
  options: [
    { prop: 'size', name: 'Size', react: 'size = ', html: '--size: ', min: 90, max: 420, step: 5, unit: 'px' },
    { prop: 'sweep', name: 'Sweep', react: 'sweep = ', html: 'const sweep = ', min: 90, max: 350, step: 5, unit: '°' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 40, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 50, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.dial-notch',
  parts: [
    {
      name: 'Notch',
      selector: '.dial-notch',
      react: ['<span className="dial-notch" />', "turn.style.setProperty('--angle',", 'angle += speed * seconds;', '.dial-notch {'],
      html: ['<span class="dial-notch"></span>', "turn.style.setProperty('--angle',", 'angle += speed * seconds;', '.dial-notch {'],
    },
    {
      name: 'Face',
      selector: '.dial-face',
      react: ['className="dial-face"', '.dial-face {'],
      html: ['<span class="dial-face">', '.dial-face {'],
    },
    {
      name: 'Knob',
      selector: '.dial',
      react: ['role="slider"', 'const moved = ((now - grip.pointer + 540) % 360) - 180;', '.dial {'],
      html: ['role="slider"', 'const moved = ((now - grip.pointer + 540) % 360) - 180;', '.dial {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'One step up or down' },
    { press: 'Page Up and Page Down', does: 'A tenth of the range' },
    { press: 'Home and End', does: 'The lowest and the highest value' },
  ],
  calm: 'With reduced motion on, the hand is at its step at once. Dragging still turns it.',
  cleanUp: 'On unmount it cancels its animation frame and removes every listener with one abort signal.',
  mustNotBreak: [
    'It is a slider to assistive technology, with a name, a value and a written value.',
    'Grabbing it anywhere never makes it jump.',
    'It stops at both ends and cannot be wound past them.',
    'The value changes while it turns, in whole steps.',
    'The page does not scroll while it is being turned by touch.',
  ],
  related: ['volume', 'rolling-number', 'polarity-switch'],
};
