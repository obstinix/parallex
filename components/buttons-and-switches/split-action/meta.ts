import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'split-action',
  name: 'Split action',
  exported: 'SplitAction',
  group: 'Buttons and switches',
  sentence: 'One button, until you break it. Then each piece does something else, and afterwards it is whole again.',
  how: 'The pieces are there from the beginning and lie edge to edge, so the whole bar is simply all of them. Breaking gives each piece a push to its side and a little spin, every one a bit different. Springs catch them. Closing uses the same springs, and a piece that hits its neighbour stops there.',
  behaviours: ['snaps apart', 'closes again', 'every piece a button', 'closes on a press elsewhere'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SplitAction } from '@/components/split-action';

<SplitAction actions={['Now', 'Tonight', 'Never']} onAct={(when) => send(when)}>
  Send
</SplitAction>`,
  props: [
    { name: 'children', type: 'string', does: 'The label of the whole bar. Required.' },
    { name: 'actions', type: 'string[]', does: 'What the pieces do, two to five of them. Required.' },
    { name: 'onAct', type: '(action: string) => void', does: 'Runs when a piece is pressed. Required.' },
    { name: 'apart', type: 'number', standard: '12', does: 'Gap between two pieces, in pixels.' },
    { name: 'crack', type: 'number', standard: '9', does: 'How much the pieces spin when it breaks.' },
    { name: 'stiffness', type: 'number', standard: '320', does: 'How quickly they fly apart and come back.' },
    { name: 'damping', type: 'number', standard: '17', does: 'How soon they lie still.' },
  ],
  options: [
    { prop: 'apart', name: 'Apart', react: 'apart = ', html: 'const apart = ', min: 3, max: 50, step: 1, unit: 'px' },
    { prop: 'crack', name: 'Crack', react: 'crack = ', html: 'const crack = ', min: 0.5, max: 40, step: 0.5 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 900, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.bar-piece:last-child',
  parts: [
    {
      name: 'Pieces',
      selector: '.bar',
      react: ['className="bar-piece"', 'for (const each of pieces) each.spin =', '.bar-piece {'],
      html: ['class="bar-piece"', 'for (const each of pieces) each.spin =', '.bar-piece {'],
    },
  ],
  keys: [
    { press: 'Enter or Space', does: 'Breaks it, or presses a piece' },
    { press: 'Arrow left and right', does: 'Go from piece to piece' },
    { press: 'Escape', does: 'Puts it together again' },
  ],
  calm: 'With reduced motion on, the pieces stand apart at once and nothing spins.',
  cleanUp: 'On unmount it cancels its animation frame and removes its listeners, the one on the document too.',
  mustNotBreak: [
    'Focus goes to the first piece when it breaks and back to the bar when it closes.',
    'While it is whole, the pieces are inert and not read out.',
    'A press anywhere else closes it.',
    'The bar takes the same room, broken or not.',
    'Every piece is at least as large as a fingertip on a phone.',
  ],
  related: ['segmented-control', 'dialog-from-trigger', 'exploded-view'],
};
