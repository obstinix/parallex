import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'press-ring',
  name: 'Press ring',
  exported: 'PressRing',
  group: 'Field',
  sentence: 'Every press sends a ring out through the sheet. Key 4 sends four, and 0 sends ten, as on a rotary phone.',
  how: 'A ring is a place, an age and nothing else. Its radius is its age times the pace. In each frame every filing asks how far it stands from each ring: close to one, it is pushed outward and turns to point away from the press. Rings cross each other because their pushes are added up.',
  behaviours: ['answers a press', 'rings that cross', 'counts for you', 'starts at the edge of the button'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { PressRing } from '@/components/press-ring';

<div style={{ height: 480 }}>
  <PressRing>
    <button data-rings={3} onClick={() => ring()}>Ring three times</button>
  </PressRing>
</div>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'What stands on the sheet. A button in it sends one ring, or as many as its data-rings says. Required.' },
    { name: 'spacing', type: 'number', standard: '9', does: 'Distance between two filings, in pixels.' },
    { name: 'needle', type: 'number', standard: '4.2', does: 'Half the length of a filing, in pixels.' },
    { name: 'pace', type: 'number', standard: '540', does: 'How fast a ring grows, in pixels a second.' },
    { name: 'width', type: 'number', standard: '13', does: 'Width of a ring, in pixels.' },
    { name: 'push', type: 'number', standard: '12', does: 'How far it moves a filing, in pixels.' },
    { name: 'apart', type: 'number', standard: '0.11', does: 'Seconds between two rings of one press.' },
  ],
  options: [
    { prop: 'spacing', name: 'Spacing', react: 'spacing = ', html: 'const spacing = ', min: 6, max: 20, step: 0.5, unit: 'px' },
    { prop: 'pace', name: 'Pace', react: 'pace = ', html: 'const pace = ', min: 80, max: 1600, step: 20 },
    { prop: 'width', name: 'Width', react: 'width = ', html: 'const width = ', min: 6, max: 120, step: 1, unit: 'px' },
    { prop: 'push', name: 'Push', react: 'push = ', html: 'const push = ', min: 3, max: 60, step: 1, unit: 'px' },
    { prop: 'apart', name: 'Apart', react: 'apart = ', html: 'const apart = ', min: 0.03, max: 0.5, step: 0.005, unit: 's' },
  ],
  traced: '.pad button:active',
  parts: [
    {
      name: 'Sheet',
      selector: '.press-ring',
      react: ['<canvas aria-hidden="true" />', 'const band = Math.exp(-off * off) * Math.exp(-ring.age * 1.2);', '.press-ring canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'const band = Math.exp(-off * off) * Math.exp(-ring.age * 1.2);', '.press-ring canvas {'],
    },
    {
      name: 'What you press',
      selector: '.pad button',
      react: ['<div className="press-ring-front">{children}</div>', 'Number(button.dataset.rings ?? 1)'],
      html: ['<div class="press-ring-front">', 'Number(button.dataset.rings ?? 1)'],
    },
  ],
  keys: [{ press: 'Space or Enter on a button', does: 'Presses it, and the rings start from its middle' }],
  calm: 'With reduced motion on, nothing travels. One still ring is drawn round the button you pressed.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'It listens to clicks, so the keyboard sends rings as well.',
    'The press itself is never delayed.',
    'No more than 24 rings are alive at once.',
    'When the last ring has gone, no frame runs.',
    'The canvas is hidden from screen readers.',
  ],
  related: ['filings', 'heat-edge', 'wake'],
};
