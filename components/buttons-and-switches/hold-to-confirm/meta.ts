import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'hold-to-confirm',
  name: 'Hold to confirm',
  exported: 'HoldToConfirm',
  group: 'Buttons and switches',
  sentence: 'You have to hold it until it is done. Let go too early, and the shredder gives the paper back.',
  how: 'One number goes up while you hold and down when you do not, and it goes down faster. It is given out on every frame, so anything can be driven by it: here the paper, the strips and the red in the button. Near the end the button begins to tremble, as a last chance to think.',
  behaviours: ['hold', 'goes back by itself', 'trembles', 'drives a scene'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { HoldToConfirm } from '@/components/hold-to-confirm';

<HoldToConfirm onConfirm={deleteAccount} onHold={(share) => (bar.current!.style.scale = \`\${share} 1\`)}>
  Hold to delete
</HoldToConfirm>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'The label. Say that one has to hold. Required.' },
    { name: 'onConfirm', type: '() => void', does: 'Runs once, when it has been held long enough. Required.' },
    { name: 'onHold', type: '(share: number) => void', does: 'Runs on every frame, from 0 to 1.' },
    { name: 'again', type: 'ReactNode', does: 'What it says after a press by a screen reader, which cannot hold.' },
    { name: 'time', type: 'number', standard: '1.6', does: 'Seconds to hold.' },
    { name: 'back', type: 'number', standard: '2.4', does: 'How many times faster it goes back.' },
    { name: 'tremble', type: 'number', standard: '2.5', does: 'How far it shakes at the end, in pixels.' },
  ],
  options: [
    { prop: 'time', name: 'Time', react: 'time = ', html: 'const time = ', min: 0.3, max: 6, step: 0.1, unit: 's' },
    { prop: 'back', name: 'Back', react: 'back = ', html: 'const back = ', min: 0.2, max: 12, step: 0.1 },
    { prop: 'tremble', name: 'Tremble', react: 'tremble = ', html: 'const tremble = ', min: 0.5, max: 16, step: 0.5, unit: 'px' },
  ],
  traced: '.shredder-paper',
  parts: [
    {
      name: 'Button',
      selector: '.hold',
      react: ['<span className="hold-fill" aria-hidden="true" />', 'share = Math.min(1, Math.max(0, share +', '.hold-fill {'],
      html: ['<span class="hold-fill" aria-hidden="true"></span>', 'share = Math.min(1, Math.max(0, share +', '.hold-fill {'],
    },
  ],
  keys: [
    { press: 'Hold Enter or Space', does: 'The same as holding the button' },
    { press: 'Let go', does: 'Takes it back' },
  ],
  calm: 'With reduced motion on, the button does not tremble. The time to hold stays the same.',
  cleanUp: 'On unmount it cancels its animation frame and its timer and removes its listeners.',
  mustNotBreak: [
    'It runs once for each hold, however long you go on holding.',
    'A screen reader that can only press gets a second question instead.',
    'If the button loses focus or the finger is taken over by a scroll, it counts as letting go.',
    'A long press does not open a menu or select the label on a phone.',
    'It is not a substitute for an undo.',
  ],
  related: ['heat-edge', 'status-button', 'polarity-switch'],
};
