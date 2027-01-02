import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'copy-with-proof',
  name: 'Copy with proof',
  exported: 'CopyWithProof',
  group: 'Buttons and switches',
  sentence: 'Press Copy, and a carbon copy slides out from under the sheet. It shows you exactly what you are about to paste.',
  how: 'A tick only says that something happened. The slip carries the very text that went into the clipboard, so you notice at once if it was the wrong one. Copy again, and it jerks and comes out anew. If the browser refuses, the text is selected for you and you are told which keys to press.',
  behaviours: ['slides out', 'shows the text', 'says when it failed', 'goes back by itself'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { CopyWithProof } from '@/components/copy-with-proof';

<CopyWithProof text="npm run dev">
  <code>npm run dev</code>
</CopyWithProof>`,
  props: [
    { name: 'text', type: 'string', does: 'What goes into the clipboard. Required.' },
    { name: 'children', type: 'ReactNode', does: 'How it is shown. Without it, the text itself.' },
    { name: 'label', type: 'string', does: 'The word on the button.' },
    { name: 'stay', type: 'number', standard: '4', does: 'Seconds the slip stays out.' },
    { name: 'slip', type: 'number', standard: '92', does: 'How far it comes out, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '260', does: 'How quickly it slides.' },
    { name: 'damping', type: 'number', standard: '22', does: 'How soon it lies still.' },
  ],
  options: [
    { prop: 'stay', name: 'Stay', react: 'stay = ', html: 'const stay = ', min: 0.5, max: 12, step: 0.5, unit: 's' },
    { prop: 'slip', name: 'Slip', react: 'slip = ', html: 'const slip = ', min: 40, max: 160, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 50, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.carbon-slip',
  parts: [
    {
      name: 'Sheet',
      selector: '.carbon-sheet',
      react: ['<div className="carbon-sheet">', 'sheet.style.transform = press', '.carbon-sheet {'],
      html: ['<div class="carbon-sheet">', 'sheet.style.transform = press', '.carbon-sheet {'],
    },
    {
      name: 'Carbon copy',
      selector: '.carbon-slip',
      react: ['<div className="carbon-slip" aria-hidden="true">', 'paper.style.transform =', '.carbon-slip {'],
      html: ['<div class="carbon-slip" aria-hidden="true">', 'paper.style.transform =', '.carbon-slip {'],
    },
  ],
  keys: [{ press: 'Enter or Space', does: 'Copies' }],
  calm: 'With reduced motion on, the slip is out or in at once.',
  cleanUp: 'On unmount it cancels its animation frame and its timer.',
  mustNotBreak: [
    'It never says copied when it was not.',
    'It works without the clipboard permission and on pages without https.',
    'Screen readers hear what was copied, once.',
    'Long texts break into lines, on the sheet and on the slip.',
    'Nothing else on the page moves when the slip comes out. Leave room for it.',
  ],
  related: ['status-button', 'label-cursor', 'stacking-sheets'],
};
