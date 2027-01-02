import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'peeking-carousel',
  name: 'Carousel with peeking edges',
  exported: 'PeekingCarousel',
  group: 'Carousel and ticker',
  sentence: 'The next poster waits at the edge. Come near with the pointer, and it leans in to see who is there.',
  how: 'At rest the neighbours show a strip of themselves, which tells you that there are more. As the pointer nears an edge, the one on that side is pulled towards it, tilts, and nudges the middle one aside. A press or a drag finishes what it started. One drag goes one poster far, however hard you throw.',
  behaviours: ['neighbours peek', 'leans towards the pointer', 'drag', 'one at a time'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { PeekingCarousel } from '@/components/peeking-carousel';

<div style={{ height: 480 }}>
  <PeekingCarousel
    label="Posters of the coast"
    slides={[{ name: 'Skerrow', picture: <img src="/skerrow.webp" alt="" /> }]}
  />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the carousel for screen readers. Required.' },
    { name: 'slides', type: '{ name: string; picture: ReactNode }[]', does: 'The slides. Each fills its frame. Required.' },
    { name: 'start', type: 'number', standard: '1', does: 'Which one is in the middle at first, counted from 0.' },
    { name: 'wide', type: 'number', standard: '0.66', does: 'Width of a slide, as a share of the whole. What is left shows the neighbours.' },
    { name: 'apart', type: 'number', standard: '18', does: 'Space between two slides, in pixels.' },
    { name: 'curious', type: 'number', standard: '0.13', does: 'How far a neighbour leans in, as a share of the width.' },
    { name: 'stiffness', type: 'number', standard: '150', does: 'How hard slides are pulled into place.' },
    { name: 'damping', type: 'number', standard: '21', does: 'How soon they settle.' },
  ],
  options: [
    { prop: 'wide', name: 'Wide', react: 'wide = ', html: 'const wide = ', min: 0.3, max: 0.95, step: 0.01 },
    { prop: 'apart', name: 'Apart', react: 'apart = ', html: 'const apart = ', min: 3, max: 80, step: 1, unit: 'px' },
    { prop: 'curious', name: 'Curious', react: 'curious = ', html: 'const curious = ', min: 0.02, max: 0.4, step: 0.01 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 600, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.peek-slide:nth-of-type(3)',
  parts: [
    {
      name: 'Slides',
      selector: '.peek-slide',
      react: ['className="peek-slide"', 'const pull = Math.sign(off) === Math.sign(lean.at) ? Math.abs(lean.at) * near : 0;', '.peek-slide {'],
      html: ['class="peek-slide"', 'const pull = Math.sign(off) === Math.sign(lean.at) ? Math.abs(lean.at) * near : 0;', '.peek-slide {'],
    },
    {
      name: 'Frame',
      selector: '.peek',
      react: ['className="peek" role="region"', 'go(Math.max(goal - 1, Math.min(goal + 1, next)));', '.peek {'],
      html: ['class="peek" role="region"', 'go(Math.max(goal - 1, Math.min(goal + 1, next)));', '.peek {'],
    },
  ],
  keys: [
    { press: 'Arrow left and right', does: 'Go one further or back' },
    { press: 'Home and End', does: 'Go to the first or the last' },
  ],
  calm: 'With reduced motion on, neighbours stay where they are and the next slide is there at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'Only the middle slide is read out, with its place in the row.',
    'A press on a neighbour brings it in. Dragging is not needed.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'It never moves on by itself.',
    'At the first and last slide nobody peeks from the empty side.',
  ],
  related: ['snap-carousel', 'coverflow', 'drag-hint'],
};
