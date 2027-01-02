import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'command-palette',
  name: 'Command palette',
  exported: 'CommandPalette',
  group: 'Overlays',
  sentence: 'Type a few letters of what you want. The letters that fit grow heavy, and the rows climb to where they belong.',
  how: 'Your letters have to occur in the right order, but not side by side, so otw finds Open the window. Letters at the beginning of a word and letters in a row count for more, and that decides the order. Every row exists all the time and has its place on a spring, so you can see which one overtook which.',
  behaviours: ['finds by letters', 'rows change places', 'letters gain weight', 'height follows'],
  inputs: ['keyboard', 'pointer'],
  dependencies: [],
  demo: {},
  usage: `import { CommandPalette } from '@/components/command-palette';

const commands = ['New page', 'Rename page', 'Invite somebody'];

<CommandPalette label="What would you like to do?" commands={commands} onRun={(command) => run(command)}>
  Commands
</CommandPalette>`,
  props: [
    { name: 'children', type: 'string', does: 'The label of the button that opens it. Required.' },
    { name: 'label', type: 'string', does: 'The question in the empty field. Required.' },
    { name: 'commands', type: 'string[]', does: 'Everything one can do. Make the list once, outside the component. Required.' },
    { name: 'onRun', type: '(command: string) => void', does: 'Runs with the chosen one. Required.' },
    { name: 'row', type: 'number', standard: '52', does: 'Height of a row, in pixels.' },
    { name: 'most', type: 'number', standard: '6', does: 'How many rows are visible before it scrolls.' },
    { name: 'stiffness', type: 'number', standard: '340', does: 'How quickly rows change places.' },
    { name: 'damping', type: 'number', standard: '30', does: 'How soon they stand still.' },
  ],
  options: [
    { prop: 'row', name: 'Row', react: 'row = ', html: 'const row = ', min: 32, max: 90, step: 1, unit: 'px' },
    { prop: 'most', name: 'Visible', react: 'most = ', html: 'const most = ', min: 3, max: 12, step: 1 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 1000, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 80, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.palette-box li',
  parts: [
    {
      name: 'Opener',
      selector: '.palette-open',
      react: ['<button type="button" className="palette-open" aria-haspopup="dialog">', 'function open() {', '.palette-open {'],
      html: ['<button type="button" class="palette-open" aria-haspopup="dialog">', 'function open() {', '.palette-open {'],
    },
  ],
  keys: [
    { press: 'Control or Command and K', does: 'Opens it from anywhere, and closes it' },
    { press: 'Letters', does: 'Narrow the list down' },
    { press: 'Arrow up and down', does: 'Go through the list' },
    { press: 'Enter', does: 'Does it' },
    { press: 'Escape', does: 'Closes it' },
  ],
  calm: 'With reduced motion on, rows are in their new order at once and weight does not glide.',
  cleanUp: 'On unmount it cancels its animation frame, closes the dialog and removes its listeners, the shortcut too.',
  mustNotBreak: [
    'Focus stays in the field. The chosen row is told to screen readers by reference.',
    'The best match is chosen after every letter, so Enter is always enough.',
    'Languages that compose letters are not interrupted by Enter.',
    'If nothing fits, it says so.',
    'Focus goes back to where you were when it closes.',
  ],
  related: ['dialog-from-trigger', 'weight-by-distance', 'filtered-grid'],
};
