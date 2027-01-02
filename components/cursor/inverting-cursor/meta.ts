import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'inverting-cursor',
  name: 'Inverting cursor',
  exported: 'InvertingCursor',
  group: 'Cursor',
  sentence: 'Under the disc everything is the other way round, the words included. Press, and the other side takes over.',
  how: 'Both sides lie on top of each other at full size, and a round hole decides where you see the other one. It follows the pointer on a spring and stretches a little when it is quick. A press makes the hole grow until nothing is left of the first side. Then the two change roles, and the next disc shows the way back.',
  behaviours: ['follows the pointer', 'shows the other side', 'press to turn', 'can be reversed'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { InvertingCursor } from '@/components/inverting-cursor';

<div style={{ height: 480 }}>
  <InvertingCursor label="Turn the sign round" front={<Open />} back={<Shut />} />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Says what a press does. Required.' },
    { name: 'front', type: 'ReactNode', does: 'What you see at first. It should fill its box and have a background. Required.' },
    { name: 'back', type: 'ReactNode', does: 'The other side, laid out the same way. Required.' },
    { name: 'radius', type: 'number', standard: '104', does: 'Radius of the disc, in pixels.' },
    { name: 'follow', type: 'number', standard: '340', does: 'How closely it follows the pointer.' },
    { name: 'stiffness', type: 'number', standard: '130', does: 'How hard it opens and closes.' },
    { name: 'damping', type: 'number', standard: '17', does: 'How soon its size settles.' },
  ],
  options: [
    { prop: 'radius', name: 'Radius', react: 'radius = ', html: 'const radius = ', min: 20, max: 320, step: 2, unit: 'px' },
    { prop: 'follow', name: 'Follow', react: 'follow = ', html: 'const follow = ', min: 20, max: 1600, step: 10 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 10, max: 600, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.invert',
  parts: [
    {
      name: 'Hole',
      selector: '.invert-back',
      react: ['<div className="invert-back" aria-hidden={!turned}>{back}</div>', 'top.style.clipPath =', '.invert-back {'],
      html: ['<div class="invert-back" aria-hidden="true">', 'top.style.clipPath =', '.invert-back {'],
    },
    {
      name: 'Press',
      selector: '.invert',
      react: ['<button type="button" aria-pressed={turned} aria-label={label} />', 'if (landing && at.r > whole() * 0.98) {', '.invert button {'],
      html: ['<button type="button" aria-pressed="false"', 'if (landing && at.r > whole() * 0.98) {', '.invert button {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Opens the disc in the middle' },
    { press: 'Space or Enter', does: 'Turns to the other side' },
  ],
  calm: 'With reduced motion on, the disc keeps its round shape and its size, and a press changes the side at once.',
  cleanUp: 'On unmount it cancels its animation frame and removes its listeners.',
  mustNotBreak: [
    'Screen readers get one side only, the one that is showing.',
    'It is one button with a pressed state. Put no links or fields inside the sides.',
    'Both sides are laid out in full, so nothing shifts under the edge.',
    'Pressing again on the way turns it back.',
  ],
  related: ['magnifier', 'opening-mask', 'filings-wipe'],
};
