import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'swipe-to-act',
  name: 'Swipe to act',
  exported: 'SwipeToAct',
  group: 'Layout and lists',
  sentence: 'Push a message to the right to send a heart, to the left to leave it for later. You feel the moment it counts.',
  how: 'The row resists until you reach the point where letting go would act. There it jumps the last bit to your finger, and the colour behind it turns solid. That jump is the whole message: before it, nothing will happen. Pull back and it lets go again. The list closes only after the row has left.',
  behaviours: ['resists, then gives', 'both ways', 'closes the gap', 'can be thrown'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SwipeToAct } from '@/components/swipe-to-act';

<SwipeToAct
  label="Messages"
  right={<span>Heart</span>}
  left={<span>Later</span>}
  onAct={(id, side) => (side === 'right' ? like(id) : snooze(id))}
  rows={messages.map((message) => ({ id: message.id, body: <Message {...message} /> }))}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the list for screen readers. Required.' },
    { name: 'rows', type: '{ id: string; body: ReactNode }[]', does: 'The rows. Take one out of the list when it has been acted on. Required.' },
    { name: 'right', type: 'ReactNode', does: 'What pushing to the right does, in a word or an icon with a name. Required.' },
    { name: 'left', type: 'ReactNode', does: 'The same for the left. Required.' },
    { name: 'onAct', type: "(id: string, side: 'left' | 'right') => void", does: 'Runs when the row has gone. Required.' },
    { name: 'reach', type: 'number', standard: '0.34', does: 'How far you push before it counts, as a share of the width.' },
    { name: 'grip', type: 'number', standard: '0.5', does: 'How much it resists before that.' },
    { name: 'stiffness', type: 'number', standard: '340', does: 'How quickly a row returns or leaves.' },
    { name: 'damping', type: 'number', standard: '27', does: 'How soon it settles.' },
  ],
  options: [
    { prop: 'reach', name: 'Reach', react: 'reach = ', html: 'const reach = ', min: 0.1, max: 0.8, step: 0.01 },
    { prop: 'grip', name: 'Grip', react: 'grip = ', html: 'const grip = ', min: 0.05, max: 2.5, step: 0.05 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 40, max: 900, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 5, max: 70, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.swipe-row:nth-of-type(3) .swipe-face',
  parts: [
    {
      name: 'Message',
      selector: '.swipe-face',
      react: ['<div className="swipe-face">{body}</div>', 'const next = ready ? far :', '.swipe-face {'],
      html: ['<div class="swipe-face">', 'const next = ready ? far :', '.swipe-face {'],
    },
    {
      name: 'What is behind it',
      selector: '.swipe-row',
      react: ['className="swipe-act" data-side="right"', "row.toggleAttribute('data-ready', ready);", '.swipe-row[data-ready] .swipe-act {'],
      html: ['class="swipe-act" data-side="right"', "row.toggleAttribute('data-ready', ready);", '.swipe-row[data-ready] .swipe-act {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Shows both actions of a row as buttons, one after the other' },
    { press: 'Enter or Space', does: 'Does it, and goes on to the next row' },
  ],
  calm: 'With reduced motion on, a row is gone at once after you let go.',
  cleanUp: 'On unmount it cancels its animation frame and removes its listeners.',
  mustNotBreak: [
    'Everything a swipe does can be done with two real buttons.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'Pulled back before you let go, nothing happens.',
    'Keyboard focus goes to the same action in the next row, and is never lost.',
    'Offer an undo. A swipe is easily made by mistake.',
  ],
  related: ['sortable-list', 'sheet-with-stops', 'stack'],
};
