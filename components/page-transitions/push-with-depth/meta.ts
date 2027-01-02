import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'push-with-depth',
  name: 'Push with depth',
  exported: 'PushWithDepth',
  group: 'Page transitions',
  sentence: 'The next room pushes this one aside. What stands close to you passes quickly, and the wall behind it takes its time.',
  how: 'All rooms stand in a row, and one number says where you are, also between two of them. Anything marked with data-depth moves a little more than its room, or a little less, in proportion to how far that room is from the middle. At rest the difference is zero, so a layout needs no correction.',
  behaviours: ['pushes', 'layers at their own speed', 'drag to go', 'goes back'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { PushWithDepth } from '@/components/push-with-depth';

const [at, setAt] = useState(0);

<div style={{ height: 480 }}>
  <PushWithDepth
    at={at}
    onMove={setAt}
    pages={rooms.map((room) => (
      <section key={room.id}>
        <h2 data-depth="-0.5">{room.name}</h2>
        <img data-depth="0.2" src={room.chair} alt="" />
      </section>
    ))}
  />
</div>`,
  props: [
    { name: 'pages', type: 'ReactNode[]', does: 'The pages in order. Mark layers with data-depth, from -0.9 far away to 0.9 close by. Required.' },
    { name: 'at', type: 'number', does: 'Which page to show, counted from 0. Required.' },
    { name: 'onMove', type: '(at: number) => void', does: 'Runs when somebody drags or uses the arrow keys to another page. Required.' },
    { name: 'wall', type: 'number', standard: '44', does: 'Gap between two pages, in pixels.' },
    { name: 'deep', type: 'number', standard: '0.9', does: 'How much the layers differ. Multiplies every data-depth.' },
    { name: 'stiffness', type: 'number', standard: '62', does: 'How hard you are pulled into the next page.' },
    { name: 'damping', type: 'number', standard: '14', does: 'How soon it comes to rest.' },
  ],
  options: [
    { prop: 'wall', name: 'Wall', react: 'wall = ', html: 'const wall = ', min: 3, max: 260, step: 1, unit: 'px' },
    { prop: 'deep', name: 'Depth', react: 'deep = ', html: 'const deep = ', min: 0.1, max: 2.5, step: 0.1 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 10, max: 400, step: 2 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.hall-number',
  parts: [
    {
      name: 'Chair',
      selector: '.hall > svg',
      react: ["page.querySelectorAll<HTMLElement>('[data-depth]')", 'for (const { layer, depth } of layers) layer.style.transform ='],
      html: ["page.querySelectorAll('[data-depth]')", 'for (const { layer, depth } of layers) layer.style.transform =', 'data-depth="0.12"'],
    },
    {
      name: 'Room',
      selector: '.walk-page',
      react: ['className="walk-page"', 'page.style.transform = away', '.walk-page {'],
      html: ['class="walk-page"', 'page.style.transform = away', '.walk-page {'],
    },
  ],
  keys: [
    { press: 'Arrow left and right', does: 'Go to the next room or back' },
    { press: 'Enter or Space', does: 'On an arrow, goes there. Focus goes along to the new page' },
  ],
  calm: 'With reduced motion on, the next page is there at once. Dragging still works.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'A press on a button inside a page is a press. Only a sideways movement becomes a drag.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'Pages out of sight are inert and cost nothing to draw.',
    'Past the first and the last page it gives a little and comes back.',
    'Keyboard focus lands in the new page.',
  ],
  related: ['shared-element', 'snap-carousel', 'fold'],
};
