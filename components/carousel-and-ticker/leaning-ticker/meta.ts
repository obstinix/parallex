import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'leaning-ticker',
  name: 'Ticker that leans with scroll speed',
  exported: 'LeaningTicker',
  group: 'Carousel and ticker',
  sentence: 'Scrolling runs the luggage belt. Start with a jerk and the cases tip back, stop short and they tip forward.',
  how: 'The belt moves with the page, a little late. What tips a case is not the speed of the belt but how suddenly that changes, as on a real one. Each case is a spring that stands on its edge, and a tall one is slower and goes further than a flat one. Nothing moves unless you scroll.',
  behaviours: ['driven by scroll', 'leans', 'wobbles to rest', 'goes round'],
  inputs: ['scroll', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { LeaningTicker } from '@/components/leaning-ticker';

<LeaningTicker
  label="Luggage on a belt"
  items={[{ width: 170, picture: <Suitcase /> }, { width: 84, picture: <Cello /> }]}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Describes the row for screen readers. Required.' },
    { name: 'items', type: '{ width: number; picture: ReactNode }[]', does: 'What stands on the belt, each with its width in pixels. Required.' },
    { name: 'ratio', type: 'number', standard: '0.9', does: 'How far the belt runs for each pixel scrolled.' },
    { name: 'lean', type: 'number', standard: '0.03', does: 'How easily things tip.' },
    { name: 'stiffness', type: 'number', standard: '95', does: 'How hard they want to stand upright.' },
    { name: 'damping', type: 'number', standard: '6', does: 'How soon they stop wobbling.' },
    { name: 'gap', type: 'number', standard: '34', does: 'Smallest space between two of them, in pixels.' },
  ],
  options: [
    { prop: 'ratio', name: 'Ratio', react: 'ratio = ', html: 'const ratio = ', min: 0.1, max: 4, step: 0.1 },
    { prop: 'lean', name: 'Lean', react: 'lean = ', html: 'const lean = ', min: 0.002, max: 0.12, step: 0.002 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 10, max: 400, step: 5 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 30, step: 0.5 },
    { prop: 'gap', name: 'Gap', react: 'gap = ', html: 'const gap = ', min: 3, max: 200, step: 1, unit: 'px' },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.belt-item:nth-of-type(2)',
  parts: [
    {
      name: 'Luggage',
      selector: '.belt-item',
      react: ['className="belt-item"', 'const push = calm.matches ? 0 : (pace - before) / seconds;', '.belt-item {'],
      html: ['class="belt-item"', 'const push = calm.matches ? 0 : (pace - before) / seconds;', '.belt-item {'],
    },
    {
      name: 'Belt',
      selector: '.belt-line',
      react: ['<div className="belt-line" />', 'line.style.backgroundPositionX =', '.belt-line {'],
      html: ['<div class="belt-line"></div>', 'line.style.backgroundPositionX =', '.belt-line {'],
    },
  ],
  keys: [{ press: 'Arrow, Page and Space keys', does: 'Scroll as they always do, and the belt runs' }],
  calm: 'With reduced motion on, the belt moves exactly with the page and everything stands upright.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its scroll listener.',
  mustNotBreak: [
    'Scrolling is never taken over. It only listens.',
    'It stands still when the page does.',
    'It finds the element that scrolls by itself, whether that is the window or a box.',
    'With few items the belt spreads them out, so there is never a jump at the edge.',
    'Nothing tips right over.',
  ],
  related: ['draggable-ticker', 'pinned-story', 'crossing-tickers'],
};
