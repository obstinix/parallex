import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'stacking-sheets',
  name: 'Stacking sheets',
  exported: 'StackingSheets',
  group: 'Scroll',
  sentence: 'Each section slides over the one before and leaves its edge showing. Here they are blankets, and it is a cold night.',
  how: 'The sheets are sticky boxes, each stopping a little lower than the last, so the browser does the moving and it cannot fall behind. The script only counts how many lie on top of each one, and presses it down and darkens it by that much. The ground keeps its light. The same number closes the eyes of whoever is in the bed.',
  behaviours: ['driven by scroll', 'sticks', 'stacks', 'sinks under weight'],
  inputs: ['scroll', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { StackingSheets } from '@/components/stacking-sheets';

<div style={{ containerType: 'size', height: '100vh', overflowY: 'auto' }}>
  <StackingSheets head={0.1}>
    <Intro />
    <ChapterOne />
    <ChapterTwo />
  </StackingSheets>
</div>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'The sheets. The first one is the ground and fills the view. Required.' },
    { name: 'head', type: 'number', standard: '0.1', does: 'Where the first sheet on top stops, as a share of the view.' },
    { name: 'edge', type: 'number', standard: '26', does: 'How much of each sheet stays visible, in pixels.' },
    { name: 'sink', type: 'number', standard: '0.025', does: 'How much smaller a sheet gets for each one on top of it.' },
    { name: 'shade', type: 'number', standard: '0.12', does: 'How much darker it gets, from 0 to 1.' },
  ],
  options: [
    { prop: 'sink', name: 'Sink', react: 'sink = ', html: 'const sink = ', min: 0.005, max: 0.12, step: 0.005 },
    { prop: 'shade', name: 'Shade', react: 'shade = ', html: 'const shade = ', min: 0.02, max: 0.25, step: 0.01 },
  ],
  traced: '.pile-sheet:nth-of-type(3)',
  parts: [
    {
      name: 'Blankets',
      selector: '.cover',
      react: ['<div className="pile-face">{child}</div>', 'faces[i]!.style.scale =', '.pile-sheet {'],
      html: ['<div class="pile-face">', 'faces[i].style.scale =', '.pile-sheet {'],
    },
    {
      name: 'Bed',
      selector: '.bed-base',
      react: ["root.style.setProperty('--on', (over - 1).toFixed(3));", '.pile-sheet:first-of-type {'],
      html: ["root.style.setProperty('--on', (over - 1).toFixed(3));", '.pile-sheet:first-of-type {'],
    },
  ],
  keys: [
    { press: 'Arrow, Page and Space keys', does: 'Scroll as they always do' },
    { press: 'Tab', does: 'Goes to the next link, and uncovers it if it is under a sheet' },
  ],
  calm: 'With reduced motion on it is the same, because nothing moves unless you move it.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'Scrolling is never taken over, and without the script the sheets still stack.',
    'Tabbing to something on a covered sheet slides the others away from it.',
    'Every sheet can be read in full before the next one arrives.',
    'Any number of sheets works, and the edges stay in order.',
    'Scrolling up takes them off again in the same way.',
  ],
  related: ['opening-mask', 'stack', 'pinned-story'],
};
