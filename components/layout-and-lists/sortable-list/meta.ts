import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'sortable-list',
  name: 'Sortable list',
  exported: 'SortableList',
  group: 'Layout and lists',
  sentence: 'Drag a row and the next one moves exactly as far the other way. They trade places hand to hand.',
  how: 'The place of every other row is worked out from where your row is now, not from when it crosses a line. Halfway between two places, both rows are halfway. Each row follows its place on a spring, and the one you let go keeps the speed it had.',
  behaviours: ['reorder', 'rows trade places', 'can be thrown', 'springs'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SortableList } from '@/components/sortable-list';

<SortableList
  label="Hardening a chisel, in order"
  items={['Heat to cherry red', 'Temper to straw', 'Quench in oil']}
  onOrderChange={(items) => save(items)}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the list for screen readers. Required.' },
    { name: 'items', type: 'string[]', does: 'The rows, in the order they start in. No two alike. Required.' },
    { name: 'onOrderChange', type: '(items: string[]) => void', does: 'Runs with the new order when a row has been let go or moved with a key.' },
    { name: 'width', type: 'number | string', standard: '400', does: 'Width of the list. It never gets wider than its parent.' },
    { name: 'row', type: 'number', standard: '52', does: 'Height of a row, in pixels.' },
    { name: 'gap', type: 'number', standard: '8', does: 'Space between rows, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '520', does: 'How hard a row is pulled to its place.' },
    { name: 'damping', type: 'number', standard: '36', does: 'How soon it settles.' },
  ],
  options: [
    { prop: 'row', name: 'Row', react: 'row = ', html: 'const row = ', min: 44, max: 96, step: 1, unit: 'px' },
    { prop: 'gap', name: 'Gap', react: 'gap = ', html: 'const gap = ', min: 0, max: 40, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 40, max: 1200, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 80, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.sortable-row',
  parts: [
    {
      name: 'Row you hold',
      selector: '.sortable-row',
      react: ['bodies.get(held.row)!.y = inside + (wanted - inside) * 0.2;', "row.toggleAttribute('data-held', true);", '.sortable-row[data-held] {'],
      html: ['bodies.get(held.row).y = inside + (wanted - inside) * 0.2;', "row.toggleAttribute('data-held', true);", '.sortable-row[data-held] {'],
    },
    {
      name: 'Rows that make way',
      selector: '.sortable',
      react: ['<ol ref={root} className="sortable"', 'return slot + smooth(', '.sortable-row {'],
      html: ['<ol class="sortable"', 'return slot + smooth(', '.sortable-row {'],
    },
    {
      name: 'Grip',
      selector: '.sortable-grip',
      react: ['<span className="sortable-grip" aria-hidden="true" />', "if (event.pointerType === 'touch' && !target.closest('.sortable-grip')) return;", '.sortable-grip {'],
      html: ['<span class="sortable-grip" aria-hidden="true"></span>', "if (event.pointerType === 'touch' && !target.closest('.sortable-grip')) return;", '.sortable-grip {'],
    },
  ],
  keys: [
    { press: 'Arrow up and down', does: 'Move the focused row by one place' },
    { press: 'Home and End', does: 'Move it to the top or the bottom' },
  ],
  calm: 'With reduced motion on, rows take their places at once. The row you hold still follows your hand.',
  cleanUp: 'On unmount it cancels its animation frame and removes its listeners.',
  mustNotBreak: [
    'After a move, the order in the page is the order you see, so Tab and screen readers follow it.',
    'The focused row keeps the focus while it moves, and its new place is announced.',
    'On a touch screen only the grip drags, so a finger on the row still scrolls the page.',
    'Past the first and last place the row resists and comes back.',
    'A row you let go keeps the speed it had.',
  ],
  related: ['expanding-card', 'snap-to-target', 'coupled-carousel'],
};
