import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'wake',
  name: 'Wake',
  exported: 'Wake',
  group: 'Field',
  sentence: 'A boat follows the pointer over a sheet of filings. Its waves spread, cross and come back from the edges.',
  how: 'Under the filings lies real water: a grid of heights, where each cell is pulled towards its four neighbours 120 times a second. The boat pushes it up at the bow and down at the stern, and nothing else is scripted. Every filing lies along the crest it is on, and takes colour from how steep the water is there.',
  behaviours: ['follows the pointer', 'waves that cross', 'bounces off the edges', 'has mass'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Wake } from '@/components/wake';

<div style={{ height: 480 }}>
  <Wake label="The Skerrow ferry" boat={<Ferry />} />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the boat for screen readers. Required.' },
    { name: 'boat', type: 'ReactNode', does: 'What sails. Draw it pointing right, at most 68 by 44 pixels. Required.' },
    { name: 'spacing', type: 'number', standard: '9', does: 'Distance between two filings, in pixels.' },
    { name: 'needle', type: 'number', standard: '4.5', does: 'Half the length of a filing in a wave, in pixels.' },
    { name: 'waves', type: 'number', standard: '150', does: 'How fast waves travel, in pixels a second. A boat that is faster draws a V.' },
    { name: 'fading', type: 'number', standard: '0.5', does: 'How soon the water is calm again.' },
    { name: 'pace', type: 'number', standard: '430', does: 'Top speed of the boat, in pixels a second.' },
  ],
  options: [
    { prop: 'spacing', name: 'Spacing', react: 'spacing = ', html: 'const spacing = ', min: 6, max: 20, step: 0.5, unit: 'px' },
    { prop: 'waves', name: 'Waves', react: 'waves = ', html: 'const waves = ', min: 60, max: 600, step: 10 },
    { prop: 'fading', name: 'Fading', react: 'fading = ', html: 'const fading = ', min: 0.1, max: 5, step: 0.1 },
    { prop: 'pace', name: 'Pace', react: 'pace = ', html: 'const pace = ', min: 80, max: 1200, step: 10 },
  ],
  traced: '.wake-boat',
  parts: [
    {
      name: 'Water',
      selector: '.wake canvas',
      react: ['<canvas aria-hidden="true" />', 'before[i] = now[i]! + (now[i]! - before[i]!) * keep + around * carry;'],
      html: ['<canvas aria-hidden="true"></canvas>', 'before[i] = now[i] + (now[i] - before[i]) * keep + around * carry;'],
    },
    {
      name: 'Boat',
      selector: '.wake-boat',
      react: ['className="wake-boat"', 'push(ship.x + cx, ship.y + cy, much);', '.wake-boat {'],
      html: ['class="wake-boat"', 'push(ship.x + cx, ship.y + cy, much);', '.wake-boat {'],
    },
  ],
  keys: [{ press: 'Arrow keys', does: 'Send the boat a little further that way' }],
  calm: 'With reduced motion on, the boat is where you point at once, and still rings lie around it.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'On a touch screen a tap sends the boat there, and a swipe still scrolls the page.',
    'When the water is calm, nothing is drawn.',
    'The water is a simulation at a fixed pace. It looks the same on slow and fast screens.',
    'The parent gives it a height.',
    'The canvas is hidden from screen readers. The boat is a button with a name.',
  ],
  related: ['filings', 'press-ring', 'lens'],
};
