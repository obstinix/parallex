import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'endless-grid',
  name: 'Endless grid',
  exported: 'EndlessGrid',
  group: 'Gallery',
  sentence: 'A tray with no edge. Drag it any way you like, throw it, and it never runs out.',
  how: 'Only the cells you can see exist. Each has a column and a row that can be any whole number, and you say what belongs there. As the tray moves, cells that leave on one side are given back and new ones are asked for on the other. The middle bulges toward you, so you always know where you are.',
  behaviours: ['drag in two directions', 'infinite canvas', 'can be thrown', 'inertia', 'only draws what is visible'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { EndlessGrid } from '@/components/endless-grid';

<EndlessGrid
  label="A tray of wooden type"
  cell={(column, row) => <Letter index={column * 5 + row * 11} />}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the grid for screen readers. Required.' },
    { name: 'cell', type: '(column: number, row: number) => ReactNode', does: 'What belongs in a cell. Columns and rows run from minus to plus infinity. Required.' },
    { name: 'height', type: 'number | string', standard: '420', does: 'Height, in pixels or as any CSS length. It fills the width.' },
    { name: 'tile', type: 'number', standard: '190', does: 'Width and height of a cell, in pixels.' },
    { name: 'gap', type: 'number', standard: '14', does: 'Space between cells, in pixels.' },
    { name: 'friction', type: 'number', standard: '2.6', does: 'How soon a thrown grid comes to rest.' },
    { name: 'bulge', type: 'number', standard: '0.3', does: 'How much smaller cells get toward the edge. 0 keeps the grid flat.' },
  ],
  options: [
    { prop: 'tile', name: 'Tile', react: 'tile = ', html: 'const tile = ', min: 60, max: 360, step: 5, unit: 'px' },
    { prop: 'gap', name: 'Gap', react: 'gap = ', html: 'const gap = ', min: 0, max: 60, step: 1, unit: 'px' },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.2, max: 10, step: 0.1 },
    { prop: 'bulge', name: 'Bulge', react: 'bulge = ', html: 'const bulge = ', min: 0, max: 0.8, step: 0.05 },
  ],
  traced: '.endless-cell:nth-of-type(20)',
  parts: [
    {
      name: 'Cell',
      selector: '.endless-cell',
      react: ['className="endless-cell"', 'cell.style.transform =', 'const scale = 1 - bulge * far * far;', '.endless-cell {'],
      html: ["cell.className = 'endless-cell';", 'cell.style.transform =', 'const scale = 1 - bulge * far * far;', '.endless-cell {'],
    },
    {
      name: 'Tray',
      selector: '.endless',
      react: ['className="endless"', 'speed[axis] *= Math.exp(-read().friction * seconds);', '.endless {'],
      html: ['<div class="endless"', 'speed[axis] *= Math.exp(-read().friction * seconds);', '.endless {'],
    },
  ],
  keys: [{ press: 'Arrow keys', does: 'Move the grid by one cell' }],
  calm: 'With reduced motion on, the grid follows the drag and stops when you let go. Arrow keys jump straight to the next cell.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes every listener with one abort signal.',
  mustNotBreak: [
    'The number of cells in the page depends on the size of the window, never on how far you have gone.',
    'A cell keeps its contents for its column and row, so going back shows the same things.',
    'The grid follows the pointer one to one at its middle and keeps the speed it is let go with.',
    'It can be focused, and the arrow keys do all that a drag does.',
    'The animation frame stops when the grid is at rest.',
  ],
  related: ['sphere', 'zoom-into-detail', 'draggable-ticker'],
};
