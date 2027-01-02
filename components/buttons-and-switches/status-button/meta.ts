import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'status-button',
  name: 'Status button',
  exported: 'StatusButton',
  group: 'Buttons and switches',
  sentence: 'It tells you what is going on while you wait, in its own words. Press it twice to see the lift get stuck.',
  how: 'You give it a function that returns a promise, and that function may say something at any time. Each new word rolls in from below and pushes the last one out, and the button springs to the width the word needs. If the promise fails, the message of the error is what the button says.',
  behaviours: ['rolls its words', 'fits its width', 'done and failed', 'goes back by itself'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { StatusButton } from '@/components/status-button';

<StatusButton
  run={async (say) => {
    say('Uploading');
    await upload(file);
    say('Checking');
    await check(file);
    return 'Sent';
  }}
>
  Send
</StatusButton>`,
  props: [
    { name: 'children', type: 'string', does: 'The label at rest. Required.' },
    { name: 'run', type: '(say: (words: string) => void) => Promise<string>', does: 'Does the work. What it returns is shown as done, and the message of an error as failed. Required.' },
    { name: 'stay', type: 'number', standard: '2.6', does: 'Seconds the result stays before the label comes back.' },
    { name: 'roll', type: 'number', standard: '260', does: 'How quickly a word rolls in.' },
    { name: 'stiffness', type: 'number', standard: '240', does: 'How hard the button is pulled to its new width.' },
    { name: 'damping', type: 'number', standard: '22', does: 'How soon the width settles.' },
  ],
  options: [
    { prop: 'stay', name: 'Stay', react: 'stay = ', html: 'const stay = ', min: 0.5, max: 9, step: 0.1, unit: 's' },
    { prop: 'roll', name: 'Roll', react: 'roll = ', html: 'const roll = ', min: 30, max: 900, step: 10 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 900, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.status',
  parts: [
    {
      name: 'Button',
      selector: '.status',
      react: ['<button ref={root} type="button" className="status">', 'function say(text: string) {', '.status {'],
      html: ['<button type="button" class="status">', 'function say(text) {', '.status {'],
    },
  ],
  keys: [{ press: 'Enter or Space', does: 'Starts it. While it works, a second press does nothing' }],
  calm: 'With reduced motion on, words and width change at once and nothing shakes.',
  cleanUp: 'On unmount it cancels its animation frame and its timer, and ignores a promise that ends later.',
  mustNotBreak: [
    'It stays focusable while it works, so nobody is thrown out of the page.',
    'Every word is also announced to screen readers, politely.',
    'It cannot be started twice at the same time.',
    'Colour is never the only sign. The words say what happened.',
    'Words that arrive quickly do not pile up.',
  ],
  related: ['hold-to-confirm', 'copy-with-proof', 'heat-edge'],
};
