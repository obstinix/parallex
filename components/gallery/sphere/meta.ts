import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'sphere',
  name: 'Sphere',
  exported: 'Sphere',
  group: 'Gallery',
  sentence: 'A collection on a globe. Throw it, and it rolls on in any direction. Press a piece and it comes round to meet you.',
  how: 'The pieces sit on a spiral that covers the ball evenly, whatever their number. A drag rolls the ball about the axis you push against, not about two fixed axes, so it never locks or flips. Pressing a piece points a spring at it, and the ball turns along the shortest way.',
  behaviours: ['drag to spin', 'can be thrown', 'inertia', 'brings a piece to the front', 'three dimensions'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Sphere } from '@/components/sphere';

<Sphere label="Stamps of the outer islands" onChoose={(index) => show(index)}>
  {stamps.map((stamp) => (
    <img key={stamp.id} src={stamp.src} alt={stamp.name} />
  ))}
</Sphere>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the collection for screen readers. Required.' },
    { name: 'children', type: 'ReactNode', does: 'The pieces, twenty or more. Each becomes a button named by its contents. Required.' },
    { name: 'size', type: 'number | string', standard: '480', does: 'Width of the ball, in pixels or as any CSS length.' },
    { name: 'tile', type: 'number', standard: '62', does: 'Width of a piece at the front, in pixels.' },
    { name: 'friction', type: 'number', standard: '1.6', does: 'How soon a thrown ball comes to rest.' },
    { name: 'stiffness', type: 'number', standard: '60', does: 'How hard the ball is turned toward a chosen piece.' },
    { name: 'grow', type: 'number', standard: '1.9', does: 'Size of the chosen piece next to the others.' },
    { name: 'onChoose', type: '(index: number) => void', does: 'Runs when a piece is chosen by press or by keyboard.' },
  ],
  options: [
    { prop: 'tile', name: 'Tile', react: 'tile = ', html: 'const tile = ', min: 24, max: 120, step: 2, unit: 'px' },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.1, max: 8, step: 0.1 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 10, max: 300, step: 5 },
    { prop: 'grow', name: 'Grow', react: 'grow = ', html: 'const grow = ', min: 1, max: 4, step: 0.1 },
  ],
  traced: '.sphere-tile',
  parts: [
    {
      name: 'Tile',
      selector: '.sphere-tile',
      react: ['className="sphere-tile"', 'element.style.transform =', 'element.style.opacity =', '.sphere-tile {'],
      html: ["button.className = 'sphere-tile';", 'element.style.transform =', 'element.style.opacity =', '.sphere-tile {'],
    },
    {
      name: 'Ball',
      selector: '.sphere',
      react: ['className="sphere"', 'rotate(dx / radius, dy / radius);', 'const angle = index * 2.399963;', '.sphere {'],
      html: ['<div class="sphere"', 'rotate(dx / radius, dy / radius);', 'const angle = index * 2.399963;', '.sphere {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Goes into the collection, to one piece' },
    { press: 'Arrow keys', does: 'Go to the nearest piece in that direction and turn it to the front' },
    { press: 'Escape', does: 'Lets go of the chosen piece' },
  ],
  calm: 'With reduced motion on, a chosen piece is at the front at once, and the ball stops when you let go.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes every listener with one abort signal.',
  mustNotBreak: [
    'Every piece is a button, and only one of them is in the Tab order at a time.',
    'A drag that starts on a piece spins the ball and does not press the piece.',
    'Pieces at the back cannot be pressed through the front.',
    'The ball turns under the pointer one to one and keeps the speed it is let go with.',
    'The animation frame stops when the ball is at rest.',
  ],
  related: ['endless-grid', 'zoom-into-detail', 'turntable'],
};
