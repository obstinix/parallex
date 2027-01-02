import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'split-panes',
  name: 'Split panes',
  exported: 'SplitPanes',
  group: 'Layout and lists',
  sentence: 'Two panes with a string between them. Pull it past the end, and it bends round your finger and twangs when you let go.',
  how: 'The divider follows your hand until a pane would get too narrow. From there only the string goes on, and the further you pull, the less it gives. So you can feel that there is an end, and see that it is not a fault. Let go, and the string is a spring with very little damping.',
  behaviours: ['drag', 'bends at the end', 'twangs', 'double press to reset'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SplitPanes } from '@/components/split-panes';

<div style={{ height: 480 }}>
  <SplitPanes label="Width of the list" start={0.3} left={<List />} right={<Mail />} />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Says what the divider changes, for screen readers. Required.' },
    { name: 'left', type: 'ReactNode', does: 'The left pane. Required.' },
    { name: 'right', type: 'ReactNode', does: 'The right pane. Required.' },
    { name: 'start', type: 'number', standard: '0.5', does: 'Where the divider stands at first, from 0 to 1. A double press brings it back there.' },
    { name: 'least', type: 'number', standard: '0.2', does: 'Smallest share either pane can have. It is never less than 132 pixels.' },
    { name: 'give', type: 'number', standard: '46', does: 'How far the string can be pulled past the end, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '300', does: 'How tight the string is.' },
    { name: 'damping', type: 'number', standard: '9', does: 'How soon it stops trembling.' },
  ],
  options: [
    { prop: 'least', name: 'Least', react: 'least = ', html: 'const least = ', min: 0.05, max: 0.45, step: 0.01 },
    { prop: 'give', name: 'Give', react: 'give = ', html: 'const give = ', min: 5, max: 160, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Tightness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 1200, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.split-handle',
  parts: [
    {
      name: 'String',
      selector: '.split-handle',
      react: ['<svg className="split-string" aria-hidden="true">', 'bow.at = calm.matches ? 0 :', '.split-string path {'],
      html: ['<svg class="split-string" aria-hidden="true">', 'bow.at = calm.matches ? 0 :', '.split-string path {'],
    },
    {
      name: 'Panes',
      selector: '.split-pane',
      react: ['<div className="split-pane">{left}</div>', "root.style.setProperty('--at', share.toFixed(5));", '.split {'],
      html: ['<div class="split-pane">', "root.style.setProperty('--at', share.toFixed(5));", '.split {'],
    },
  ],
  keys: [
    { press: 'Arrow left and right', does: 'Move the divider a little, with Shift a lot' },
    { press: 'Home and End', does: 'Move it as far as it goes' },
    { press: 'Enter', does: 'Brings it back to where it started' },
  ],
  calm: 'With reduced motion on, the string stays straight and the divider does not glide.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The divider is a separator with a value, and screen readers announce it.',
    'The handle is 28 pixels wide, however thin the string looks.',
    'Neither pane can be lost.',
    'Text keeps its size and breaks into new lines.',
    'Proportions stay when the window changes.',
  ],
  related: ['volume', 'sheet-with-stops', 'sortable-list'],
};
