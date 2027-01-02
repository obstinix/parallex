import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'drag-hint',
  name: 'Drag hint',
  exported: 'DragHint',
  group: 'Cursor',
  sentence: 'The pointer says that you can drag, which way, and how much is left. Its arrows get shorter as you reach the end.',
  how: 'The two arrows are as long as the room on their side. At the left edge there is no left arrow at all. Below it is an ordinary scrolling box, so the wheel, the keys and a finger work as they always do. Dragging moves that same box and lets it run on when you let go.',
  behaviours: ['follows the pointer', 'drag to scroll', 'shows how much is left', 'runs on'],
  inputs: ['drag', 'pointer', 'scroll', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { DragHint } from '@/components/drag-hint';

<div style={{ height: 420 }}>
  <DragHint label="The hills, west to east">
    <WidePicture />
  </DragHint>
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the scrolling area for screen readers. Required.' },
    { name: 'children', type: 'ReactNode', does: 'What is wider than its box. Required.' },
    { name: 'size', type: 'number', standard: '78', does: 'Width of the disc, in pixels.' },
    { name: 'arms', type: 'number', standard: '58', does: 'Length of an arrow with everything still ahead of it, in pixels.' },
    { name: 'friction', type: 'number', standard: '2.4', does: 'How soon it stops after you let go.' },
    { name: 'follow', type: 'number', standard: '480', does: 'How closely the disc follows the pointer.' },
  ],
  options: [
    { prop: 'size', name: 'Size', react: 'size = ', html: 'const size = ', min: 30, max: 180, step: 2, unit: 'px' },
    { prop: 'arms', name: 'Arms', react: 'arms = ', html: 'const arms = ', min: 10, max: 180, step: 2, unit: 'px' },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.3, max: 12, step: 0.1 },
    { prop: 'follow', name: 'Follow', react: 'follow = ', html: 'const follow = ', min: 40, max: 2000, step: 20 },
  ],
  traced: '.hinted-hint circle',
  parts: [
    {
      name: 'Hint',
      selector: '.hinted-hint circle',
      react: ['<svg className="hinted-hint" aria-hidden="true">', 'const reach = (share: number) => half + 10 + Math.sqrt(share) * arms * shown.open;', '.hinted-hint {'],
      html: ['<svg class="hinted-hint" aria-hidden="true">', 'const reach = (share) => half + 10 + Math.sqrt(share) * arms * shown.open;', '.hinted-hint {'],
    },
    {
      name: 'Room',
      selector: '.hinted-room',
      react: ['className="hinted-room"', 'room.scrollLeft = place;', '.hinted-room {'],
      html: ['class="hinted-room"', 'room.scrollLeft = place;', '.hinted-room {'],
    },
  ],
  keys: [
    { press: 'Arrow left and right', does: 'Scroll it, as in any scrolling box' },
    { press: 'Home and End', does: 'Go to either end' },
  ],
  calm: 'With reduced motion on, the disc stays with the pointer and the picture stops where you let go.',
  cleanUp: 'On unmount it cancels its animation frame and removes its listeners.',
  mustNotBreak: [
    'It is a real scrolling box. Without the script it still scrolls.',
    'On a touch screen there is no disc, and a finger scrolls it natively.',
    'The wheel and the keys are never taken over.',
    'Links inside can still be pressed. Only a real drag is a drag.',
    'The arrows tell the truth about what is left.',
  ],
  related: ['label-cursor', 'snap-carousel', 'endless-grid'],
};
