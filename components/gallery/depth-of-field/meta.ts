import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'depth-of-field',
  name: 'Depth of field',
  exported: 'DepthOfField',
  group: 'Gallery',
  sentence: 'One view, five distances. Press what you want to look at, and the focus travels there through everything between.',
  how: 'A lens is blurred by the difference of one over the distance, not by the distance. That is why two hills far away are sharp together while the glass in front of you and the cat behind it never are. The focus is one number on that scale, moved by a spring, and every layer works out its blur from it.',
  behaviours: ['moves the focus', 'real lens blur', 'parallax', 'press to look'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { DepthOfField } from '@/components/depth-of-field';

<div style={{ height: 480 }}>
  <DepthOfField
    label="What to look at"
    layers={[
      { name: 'The rain', depth: 1, picture: <Rain /> },
      { name: 'The street', depth: 6, picture: <Street /> },
    ]}
  />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Says what is being chosen. Required.' },
    { name: 'layers', type: '{ name: string; depth: number; picture: ReactNode }[]', does: 'From the nearest to the furthest. Depth is a distance, in any unit. Draw each as an SVG with clear parts. Required.' },
    { name: 'start', type: 'number', standard: '1', does: 'The layer in focus at first, counted from 0.' },
    { name: 'aperture', type: 'number', standard: '15', does: 'How much is blurred. A wide lens has a large number.' },
    { name: 'parallax', type: 'number', standard: '26', does: 'How far the nearest layer shifts as the pointer moves, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '62', does: 'How quickly the focus is pulled.' },
    { name: 'damping', type: 'number', standard: '14', does: 'How soon it settles. Too small, and it hunts like an old camera.' },
  ],
  options: [
    { prop: 'aperture', name: 'Aperture', react: 'aperture = ', html: 'const aperture = ', min: 3, max: 50, step: 1, unit: 'px' },
    { prop: 'parallax', name: 'Parallax', react: 'parallax = ', html: 'const parallax = ', min: 3, max: 90, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 5, max: 400, step: 1 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 50, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.focus-layer',
  parts: [
    {
      name: 'Layers',
      selector: '.focus-layer',
      react: ['className="focus-layer"', 'const blur = Math.abs(near - focus) * aperture;', '.focus-layer {'],
      html: ['class="focus-layer"', 'const blur = Math.abs(near - focus) * aperture;', '.focus-layer {'],
    },
    {
      name: 'Name',
      selector: '.focus-name',
      react: ['<p className="focus-name" aria-hidden="true">', '.focus-name {'],
      html: ['<p class="focus-name" aria-hidden="true">', '.focus-name {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Look at the next thing, nearer or further' },
    { press: 'Home and End', does: 'Look at the nearest or the furthest' },
  ],
  calm: 'With reduced motion on, the focus changes at once and nothing shifts with the pointer.',
  cleanUp: 'On unmount it cancels its animation frame and removes its listeners.',
  mustNotBreak: [
    'What is in focus has a name, which is shown and read out.',
    'Only painted parts of a layer catch a press, so you can press what you see behind.',
    'Text that must be read does not belong in a layer.',
    'The edges never show. Each layer is a little larger than the frame.',
    'When the focus rests, no frame runs.',
  ],
  related: ['zoom-into-detail', 'opening-mask', 'lens'],
};
