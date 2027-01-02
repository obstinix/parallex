import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'filtered-grid',
  name: 'Filtered grid',
  exported: 'FilteredGrid',
  group: 'Layout and lists',
  sentence: 'Twelve mushrooms, sorted by what happens to you. Those that stay walk over, the others sink into the ground.',
  how: 'The browser lays out the grid, and the script only remembers where everything was. An item that stays starts at its old place and is pulled to its new one by a spring, with whatever speed it already had. One that goes is taken out of the grid at once, so the others can move, and shrinks where it stood.',
  behaviours: ['closes ranks', 'grows and sinks', 'keeps its speed', 'height follows'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { FilteredGrid } from '@/components/filtered-grid';

const [only, setOnly] = useState<string | null>(null);

<FilteredGrid
  label="Mushrooms"
  only={only}
  items={mushrooms.map((each) => ({ id: each.name, kind: each.kind, body: <Mushroom {...each} /> }))}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the list for screen readers. Required.' },
    { name: 'items', type: '{ id: string; kind: string; body: ReactNode }[]', does: 'Everything there is, in order. Required.' },
    { name: 'only', type: 'string | null', does: 'Which kind to show. Null shows all. Required.' },
    { name: 'cell', type: 'number', standard: '150', does: 'Smallest width of a cell, in pixels. Two always fit side by side.' },
    { name: 'gap', type: 'number', standard: '14', does: 'Space between cells, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '190', does: 'How hard things are pulled to their place.' },
    { name: 'damping', type: 'number', standard: '21', does: 'How soon they settle.' },
    { name: 'sprout', type: 'number', standard: '0.05', does: 'Seconds between one newcomer and the next.' },
  ],
  options: [
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 900, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 70, step: 1 },
    { prop: 'sprout', name: 'One by one', react: 'sprout = ', html: 'const sprout = ', min: 0.01, max: 0.4, step: 0.01, unit: 's' },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.sift-item:nth-of-type(8)',
  parts: [
    {
      name: 'Mushroom',
      selector: '.sift-item',
      react: ['className="sift-item"', 'body.style.transform = up === 1', '.sift-body {'],
      html: ['class="sift-item"', 'body.style.transform = up === 1', '.sift-body {'],
    },
    {
      name: 'Grid',
      selector: '.sift',
      react: ['className="sift"', 'sort(only: string | null) {', '.sift {'],
      html: ['class="sift"', 'sort(only) {', '.sift {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Goes to the choice' },
    { press: 'Arrow keys', does: 'Choose the next or the one before' },
  ],
  calm: 'With reduced motion on, the new selection is simply there.',
  cleanUp: 'On unmount it cancels its animation frame.',
  mustNotBreak: [
    'Choose again while it moves, and everything turns from where it is.',
    'What is hidden is out of the document flow, out of the tab order and not read out.',
    'The order never changes, whatever you filter.',
    'The page below follows the height smoothly.',
    'It works with any number of columns, also when the window changes.',
  ],
  related: ['sortable-list', 'expanding-card', 'dissolve-and-reform'],
};
