import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'folding-paper',
  name: 'Folding paper',
  exported: 'FoldingPaper',
  group: 'Loading and 3D',
  sentence: 'A sheet from a long meeting, seven folds away from being useful. Pull it through, or press and throw.',
  how: 'The sheet is really cut along its creases. Each fold splits whatever lies under it, turns one side over and remembers in which layer it ended up. So every point of the paper, and every printed line on it, can be followed from the flat sheet into the wing. It is drawn on a plain canvas, from back to front.',
  behaviours: ['folds step by step', 'pull it both ways', 'real creases', 'flies off'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { FoldingPaper } from '@/components/folding-paper';

<div style={{ height: 520 }}>
  <FoldingPaper label="Fold the letter" onThrow={() => send()} />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names it for screen readers. Required.' },
    { name: 'onThrow', type: '() => void', does: 'Runs when it takes off.' },
    { name: 'pace', type: 'number', standard: '1.9', does: 'Folds in a second.' },
    { name: 'crease', type: 'number', standard: '0.34', does: 'How dark the creases are, from 0 to 1.' },
    { name: 'lamp', type: 'number', standard: '0.5', does: 'How far to the right the light stands.' },
    { name: 'power', type: 'number', standard: '1.25', does: 'How strong the light is.' },
  ],
  options: [
    { prop: 'pace', name: 'Pace', react: 'pace = ', html: 'const pace = ', min: 0.3, max: 8, step: 0.1 },
    { prop: 'crease', name: 'Creases', react: 'crease = ', html: 'const crease = ', min: 0.02, max: 0.95, step: 0.01 },
    { prop: 'lamp', name: 'Light', react: 'lamp = ', html: 'const lamp = ', min: 0.1, max: 3, step: 0.1 },
    { prop: 'power', name: 'Brightness', react: 'power = ', html: 'const power = ', min: 0.1, max: 1.8, step: 0.05 },
  ],
  traced: '.paper-stage',
  parts: [
    {
      name: 'Sheet',
      selector: '.paper-stage',
      react: ['<canvas aria-hidden="true" />', 'function planOf() {', '.paper canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'function planOf() {', '.paper canvas {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Fold one step, or take it back' },
    { press: 'Home and End', does: 'Lay it flat or fold it all' },
    { press: 'Enter on the button', does: 'Folds it, then throws it' },
  ],
  calm: 'With reduced motion on, each step is there at once, and a thrown plane is simply gone.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'Let go anywhere, and it goes on to the nearest finished fold.',
    'Each step is told in words.',
    'Layers never show through each other.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'A new sheet is there after every throw.',
  ],
  related: ['fold', 'turntable', 'exploded-view'],
};
