import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'following-popover',
  name: 'Popover whose arrow follows',
  exported: 'FollowingPopover',
  group: 'Overlays',
  sentence: 'Carry the snail about. What it says finds room somewhere near, and the tail never lets go of it.',
  how: 'The bubble and its tail are two shapes of one colour. The tail starts inside the bubble and ends at the snail, so it can slide along an edge and round a corner without anybody having to work out where it is attached. Above, below and both sides are weighed up all the time, and the side it is on gets a bonus, so it does not dither. If the two meet on the way, the bubble goes round.',
  behaviours: ['drag the anchor', 'finds room', 'tail bends', 'fits its words'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { FollowingPopover } from '@/components/following-popover';

<div style={{ height: 480 }}>
  <FollowingPopover label="Pin. Arrow keys move it" anchor={<Pin />} onMove={({ x, y }) => save(x, y)}>
    Harlow Point
  </FollowingPopover>
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names what can be moved, for screen readers. Required.' },
    { name: 'anchor', type: 'ReactNode', does: 'The thing that can be moved. Required.' },
    { name: 'children', type: 'ReactNode', does: 'What is in the bubble. Required.' },
    { name: 'onMove', type: '(place: { x: number; y: number; speed: number }) => void', does: 'Runs on every frame that moves, with the place from 0 to 1.' },
    { name: 'away', type: 'number', standard: '26', does: 'Distance between the two, in pixels.' },
    { name: 'tail', type: 'number', standard: '15', does: 'Half the width of the tail, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '210', does: 'How closely the bubble follows.' },
    { name: 'damping', type: 'number', standard: '20', does: 'How soon it hangs still.' },
  ],
  options: [
    { prop: 'away', name: 'Distance', react: 'away = ', html: 'const away = ', min: 4, max: 120, step: 1, unit: 'px' },
    { prop: 'tail', name: 'Tail', react: 'tail = ', html: 'const tail = ', min: 4, max: 40, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 10, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 50, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.bubble',
  parts: [
    {
      name: 'Bubble',
      selector: '.bubble',
      react: ['<div className="bubble" role="status">', 'const spots = [', '.bubble {'],
      html: ['<div class="bubble" role="status">', 'const spots = [', '.bubble {'],
    },
    {
      name: 'Snail',
      selector: '.bubble-anchor',
      react: ['className="bubble-anchor"', 'function put(x: number, y: number) {', '.bubble-anchor {'],
      html: ['class="bubble-anchor"', 'function put(x, y) {', '.bubble-anchor {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Move the anchor, with Shift three times as far' },
  ],
  calm: 'With reduced motion on, the bubble is at its place at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects both observers and removes its listeners.',
  mustNotBreak: [
    'The bubble never leaves the box and never covers the anchor for long.',
    'The anchor stays in the box too, also when the window gets smaller.',
    'New words are read out, and the bubble grows or shrinks to fit them.',
    'The tail points at the anchor at every moment, from every side.',
    'It stands still when nothing moves.',
  ],
  related: ['travelling-tooltip', 'label-cursor', 'words-on-a-path'],
};
