import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'snap-carousel',
  name: 'Snap carousel',
  exported: 'SnapCarousel',
  group: 'Carousel and ticker',
  sentence: 'A row of cards with the next one always in view. Throw it, and it stops where the throw was heading.',
  how: 'Where it lands is decided when you let go: its place plus a little of its speed, rounded to the nearest card. A spring that already has that speed takes it there, so the throw and the snap are one movement. At the ends it gives by a third of what you pull.',
  behaviours: ['snaps', 'can be thrown', 'drag sideways', 'shows the next card', 'rubber band at the ends'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SnapCarousel } from '@/components/snap-carousel';

<SnapCarousel label="Tools by temper" defaultIndex={2}>
  <figure>Twist drill</figure>
  <figure>Centre punch</figure>
  <figure>Cold chisel</figure>
</SnapCarousel>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the carousel for screen readers. Required.' },
    { name: 'children', type: 'ReactNode', does: 'The cards. Each fills the height. Required.' },
    { name: 'defaultIndex', type: 'number', standard: '0', does: 'The card it starts on.' },
    { name: 'onIndexChange', type: '(index: number) => void', does: 'Runs when another card becomes the current one.' },
    { name: 'width', type: 'number | string', standard: '560', does: 'Width of the window, in pixels or as any CSS length.' },
    { name: 'height', type: 'number | string', standard: '320', does: 'Height of the window, in pixels or as any CSS length.' },
    { name: 'item', type: 'number | string', standard: '250', does: 'Width of a card, in pixels or as any CSS length.' },
    { name: 'gap', type: 'number', standard: '12', does: 'Space between cards, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '210', does: 'How hard it is pulled to the card.' },
    { name: 'damping', type: 'number', standard: '26', does: 'How soon it settles.' },
    { name: 'throwing', type: 'number', standard: '0.18', does: 'How many seconds of its speed count when it is let go.' },
  ],
  options: [
    { prop: 'item', name: 'Card', react: 'item = ', html: '--item: ', min: 120, max: 420, step: 5, unit: 'px' },
    { prop: 'gap', name: 'Gap', react: 'gap = ', html: '--gap: ', min: 0, max: 60, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 600, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 60, step: 1 },
    { prop: 'throwing', name: 'Throwing', react: 'throwing = ', html: 'const throwing = ', min: 0, max: 0.6, step: 0.02, unit: 's' },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.snap-item',
  parts: [
    {
      name: 'Card',
      selector: '.snap-item[data-current]',
      react: ['className="snap-item"', 'goTo(Math.round(-(x + speed * read().throwing) / stride()));', '.snap-item {'],
      html: ['<div class="snap-item"', 'goTo(Math.round(-(x + speed * read().throwing) / stride()));', '.snap-item {'],
    },
    {
      name: 'Row',
      selector: '.snap',
      react: ['<div className="snap-row">', 'row.style.transform =', '.snap-row {'],
      html: ['<div class="snap-row">', 'row.style.transform =', '.snap-row {'],
    },
  ],
  keys: [
    { press: 'Left and right arrows', does: 'Go to the card before or after' },
    { press: 'Home and End', does: 'Go to the first or last card' },
  ],
  calm: 'With reduced motion on, the next card is there at once. Dragging still follows the pointer.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes every listener with one abort signal.',
  mustNotBreak: [
    'It can be focused, and each card is announced with its number.',
    'The row follows the pointer one to one between the ends.',
    'A throw and the snap are one movement with no stop in between.',
    'It can be caught in the middle of a throw.',
    'On touch screens the page still scrolls up and down over it.',
  ],
  related: ['coupled-carousel', 'draggable-ticker', 'endless-grid'],
};
