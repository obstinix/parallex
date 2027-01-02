import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'stack',
  name: 'Stack',
  exported: 'Stack',
  group: 'Gallery',
  sentence: 'A pile of shopping lists found in the shop. Throw the top one off, and it slides back in underneath.',
  how: 'You hold a sheet where you took it, so pulling at a corner turns it. When you let go it looks at where its speed would carry it. Far enough, and it flies clear of the pile, is moved to the bottom while nothing overlaps it, and comes back under the rest. Not far enough, and it returns to the top.',
  behaviours: ['can be thrown', 'goes to the bottom', 'turns as you pull', 'untidy'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Stack } from '@/components/stack';

<Stack label="Notes" sheets={notes.map((note) => <Note key={note.id} {...note} />)} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the pile for screen readers. Required.' },
    { name: 'sheets', type: 'ReactNode[]', does: 'What is in it, from the top down. Any sizes. Required.' },
    { name: 'mess', type: 'number', standard: '9', does: 'How untidy the pile is, in pixels and degrees.' },
    { name: 'away', type: 'number', standard: '130', does: 'How far a sheet must be thrown to leave the top, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '170', does: 'How hard a sheet is pulled back to the pile.' },
    { name: 'damping', type: 'number', standard: '20', does: 'How soon it lies still.' },
    { name: 'weight', type: 'number', standard: '0.14', does: 'How much it turns when you pull it at the edge.' },
  ],
  options: [
    { prop: 'mess', name: 'Mess', react: 'mess = ', html: 'const mess = ', min: 3, max: 40, step: 1 },
    { prop: 'away', name: 'Away', react: 'away = ', html: 'const away = ', min: 30, max: 400, step: 5, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 60, step: 1 },
    { prop: 'weight', name: 'Weight', react: 'weight = ', html: 'const weight = ', min: 0.02, max: 0.8, step: 0.02 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.pile-sheet',
  parts: [
    {
      name: 'Sheets',
      selector: '.pile-sheet',
      react: ['className="pile-sheet"', 'sheet.vt += (held.dx * my - held.dy * mx) * weight * 0.06;', '.pile-sheet {'],
      html: ['class="pile-sheet"', 'sheet.vt += (held.dx * my - held.dy * mx) * weight * 0.06;', '.pile-sheet {'],
    },
    {
      name: 'Pile',
      selector: '.pile',
      react: ['className="pile" role="group"', 'order = [...order.filter((each) => each !== index), index];', '.pile {'],
      html: ['class="pile" role="group"', 'order = [...order.filter((each) => each !== index), index];', '.pile {'],
    },
  ],
  keys: [
    { press: 'Arrow right or down, Space, Enter', does: 'Sends the top one to the bottom' },
    { press: 'Arrow left or up', does: 'Brings the last one back to the top' },
  ],
  calm: 'With reduced motion on, the next sheet is on top at once. While you drag, the sheet follows your hand.',
  cleanUp: 'On unmount it cancels its animation frame and removes its listeners.',
  mustNotBreak: [
    'Only the sheet on top is read out, with its place in the pile.',
    'Nothing is ever lost. Every sheet comes round again.',
    'A sheet changes its level only when it is clear of the others, so it never cuts through them.',
    'Sheets may have any size and shape.',
    'When the pile lies still, no frame runs.',
  ],
  related: ['coverflow', 'sortable-list', 'snap-carousel'],
};
