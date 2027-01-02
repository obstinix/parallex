import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'coupled-carousel',
  name: 'Coupled carousel',
  exported: 'CoupledCarousel',
  group: 'Carousel and ticker',
  sentence: 'Two reels on one axle. Pull either, and the other runs the opposite way until a pair meets in the middle.',
  how: 'There is one number, the place on the axle. The left reel moves up by it and the right reel moves down by it, so they can never drift apart. Dragging the right half simply counts backwards. Letting go throws the number on, and a spring brings it to the nearest whole one.',
  behaviours: ['two strips move in opposite directions', 'snaps', 'can be thrown', 'drag up and down', 'rubber band at the ends'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { CoupledCarousel } from '@/components/coupled-carousel';

<CoupledCarousel
  label="Radio alphabet"
  pairs={[
    { name: 'A, Alfa', left: <h2>A</h2>, right: <p>Alfa</p> },
    { name: 'F, Foxtrot', left: <h2>F</h2>, right: <p>Foxtrot</p> },
  ]}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the carousel for screen readers. Required.' },
    { name: 'pairs', type: '{ name: string; left: ReactNode; right: ReactNode }[]', does: 'What meets in the middle, and what to call it. Required.' },
    { name: 'height', type: 'number | string', standard: '420', does: 'Height, in pixels or as any CSS length. It fills the width.' },
    { name: 'rubber', type: 'number', standard: '0.32', does: 'How far it can be pulled past either end. 0 stops dead.' },
    { name: 'throwing', type: 'number', standard: '0.2', does: 'How many seconds of its speed count when it is let go.' },
    { name: 'stiffness', type: 'number', standard: '150', does: 'How hard the reels are pulled to the nearest pair.' },
    { name: 'damping', type: 'number', standard: '21', does: 'How soon they settle.' },
  ],
  options: [
    { prop: 'rubber', name: 'Rubber', react: 'rubber = ', html: 'const rubber = ', min: 0, max: 1, step: 0.02 },
    { prop: 'throwing', name: 'Throwing', react: 'throwing = ', html: 'const throwing = ', min: 0, max: 0.6, step: 0.02, unit: 's' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 500, step: 5 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 50, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.coupled-reel',
  parts: [
    {
      name: 'Left reel',
      selector: ".coupled-window[data-side='left']",
      react: ['left.style.transform = `translateY(${-place * 100}%)`;'],
      html: ['<div class="coupled-window" data-side="left">', 'left.style.transform = `translateY(${-place * 100}%)`;'],
    },
    {
      name: 'Right reel',
      selector: ".coupled-window[data-side='right']",
      react: ['right.style.transform = `translateY(${place * 100}%)`;', ".coupled-reel[data-side='right'] .coupled-cell {"],
      html: ['<div class="coupled-window" data-side="right">', 'right.style.transform = `translateY(${place * 100}%)`;', ".coupled-reel[data-side='right'] .coupled-cell {"],
    },
  ],
  keys: [
    { press: 'Up and down arrows', does: 'Go to the pair before or after' },
    { press: 'Home and End', does: 'Go to the first or last pair' },
  ],
  calm: 'With reduced motion on, the next pair is there at once. Dragging still follows the pointer.',
  cleanUp: 'On unmount it cancels its animation frame and removes every listener with one abort signal.',
  mustNotBreak: [
    'The reels share one position, so a pair always meets exactly.',
    'The half you drag follows the pointer one to one.',
    'It can be caught in the middle of a throw.',
    'It can be focused, and the current pair is announced by name and number.',
    'Only the current pair is read by screen readers.',
  ],
  related: ['snap-carousel', 'draggable-ticker', 'rolling-number'],
};
