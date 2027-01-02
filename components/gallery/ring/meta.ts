import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'ring',
  name: 'Ring',
  exported: 'Ring',
  group: 'Gallery',
  sentence: 'Twelve pictures in a drum. Turn it slowly and you can look at each. Spin it, and the gull flies.',
  how: 'This is a zoetrope from 1834. Its slits let you see each picture for an instant, always in the same spot, and the eye does the rest. Here the ring turns smoothly while it is slow. Above about seven pictures a second it is shown only at the moments when a picture stands exactly in front.',
  behaviours: ['drag to spin', 'pictures come alive', 'runs down', '3D'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Ring } from '@/components/ring';

<Ring label="A horse, running" pictures={frames.map((frame) => <img key={frame} src={frame} alt="" />)} />`,
  props: [
    { name: 'label', type: 'string', does: 'Says what is in the drum and what happens. Required.' },
    { name: 'pictures', type: 'ReactNode[]', does: 'One turn of a movement, in order. Ten to sixteen work well. Required.' },
    { name: 'push', type: 'number', standard: '760', does: 'How much speed the button gives, in degrees a second.' },
    { name: 'friction', type: 'number', standard: '0.34', does: 'How soon it runs down.' },
    { name: 'blend', type: 'number', standard: '7', does: 'Pictures a second from which they become one.' },
    { name: 'tilt', type: 'number', standard: '13', does: 'How far you look down into the drum, in degrees.' },
  ],
  options: [
    { prop: 'push', name: 'Push', react: 'push = ', html: 'const push = ', min: 60, max: 1600, step: 20 },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.05, max: 3, step: 0.05 },
    { prop: 'blend', name: 'Blend', react: 'blend = ', html: 'const blend = ', min: 3, max: 24, step: 1 },
    { prop: 'tilt', name: 'Tilt', react: 'tilt = ', html: 'const tilt = ', min: 3, max: 40, step: 1, unit: '°' },
  ],
  traced: '.drum-picture',
  parts: [
    {
      name: 'Pictures',
      selector: '.drum-picture',
      react: ['className="drum-picture"', 'const seen = angle + (snapped - angle) * still;', '.drum-picture {'],
      html: ['class="drum-picture"', 'const seen = angle + (snapped - angle) * still;', '.drum-picture {'],
    },
    {
      name: 'Wall',
      selector: '.drum-wall i',
      react: ['<div className="drum-wall">', 'wall.style.transform =', '.drum-wall i {'],
      html: ['<div class="drum-wall">', 'wall.style.transform =', '.drum-wall i {'],
    },
  ],
  keys: [{ press: 'Space or Enter on the button', does: 'Gives it a push, and another one on top' }],
  calm: 'With reduced motion on, the button goes one picture further and nothing spins by itself.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'It never spins unasked, and it always comes to rest.',
    'At full speed no more than a few pictures a second change brightness, so nothing flickers.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'The button does what the drag does.',
    'The pictures are the same size and sit in the same spot.',
  ],
  related: ['turntable', 'sphere', 'coverflow'],
};
