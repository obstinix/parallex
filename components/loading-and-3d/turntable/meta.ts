import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'turntable',
  name: 'Turntable',
  exported: 'Turntable',
  group: 'Loading and 3D',
  sentence: 'Spin the thing and look at it from all sides. It is real geometry, described in a few lines and drawn without a 3D library.',
  how: 'You describe a shape the way a lathe makes it: radius and height, ring after ring. The component turns that into triangles and one small WebGL program lights them as if they stood in a photo studio. Steel looks like steel because it reflects that studio, so the light moves over the facets as you turn it. Let go, and the friction of the table slows it down.',
  behaviours: ['drag to spin', 'keeps spinning', 'reflections move', 'leans and comes back'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { type Maker, Turntable } from '@/components/turntable';

function cup(make: Maker) {
  const steel = { colour: '#dfe2e5', shine: 0.9 };
  make.turned([[0, 0], [0.7, 0], [0.9, 1.4], [0.84, 1.4], [0.64, 0.1]], 48, steel);
  make.tube([[0.8, 1.2, 0], [1.3, 1, 0], [1.1, 0.4, 0], [0.75, 0.4, 0]], [0.07, 0.07], 8, steel);
}

<div style={{ height: 480 }}>
  <Turntable label="Turn the cup" model={cup} />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the control for screen readers. Required.' },
    { name: 'model', type: '(make: Maker) => void', does: 'Builds the shape from turned, tube and face. Define it outside your component. Required.' },
    { name: 'start', type: 'number', standard: '-28', does: 'The angle it starts at, in degrees.' },
    { name: 'tilt', type: 'number', standard: '17', does: 'How far down you look on it, in degrees.' },
    { name: 'friction', type: 'number', standard: '2.1', does: 'How quickly the spin dies. Smaller spins longer.' },
    { name: 'grip', type: 'number', standard: '0.42', does: 'Degrees it turns for each pixel you drag.' },
    { name: 'size', type: 'number', standard: '1.9', does: 'How much room is shown around the middle. Smaller comes closer.' },
    { name: 'ticks', type: 'number', standard: '72', does: 'Marks round the table.' },
  ],
  options: [
    { prop: 'tilt', name: 'Tilt', react: 'tilt = ', html: 'const tilt = ', min: 3, max: 70, step: 1, unit: '°' },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.2, max: 12, step: 0.1 },
    { prop: 'grip', name: 'Grip', react: 'grip = ', html: 'const grip = ', min: 0.1, max: 1.5, step: 0.02 },
    { prop: 'size', name: 'Room', react: 'size = ', html: 'const size = ', min: 1.1, max: 5, step: 0.1 },
  ],
  traced: '.turntable',
  parts: [
    {
      name: 'Table',
      selector: '.turntable',
      react: ['ref={root}', 'speed *= Math.exp(-read().friction * seconds);', '.turntable {'],
      html: ['<div class="turntable"', 'speed *= Math.exp(-read().friction * seconds);', '.turntable {'],
    },
    {
      name: 'Light',
      selector: '.turntable canvas',
      react: ['float mirror = room(reflect(-view, n));', 'vec3 lit ='],
      html: ['float mirror = room(reflect(-view, n));', 'vec3 lit ='],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Turn it by 15 degrees' },
    { press: 'Home', does: 'Turns it back to where it started' },
  ],
  calm: 'With reduced motion on, it stops where you let go, and keys turn it at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'A tap does something too. It turns the side you tapped to the front.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'Nothing is drawn while nothing moves.',
    'Lines round the table take the text colour and follow the theme.',
    'The shape comes from code. There is no file to load.',
  ],
  related: ['exploded-view', 'sphere', 'dial'],
};
