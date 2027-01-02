import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'tree-that-unfolds',
  name: 'Tree that unfolds',
  exported: 'TreeThatUnfolds',
  group: 'Layout and lists',
  sentence: 'Open a reason and it grows more of them. The branch comes first, and the words appear where it arrives.',
  how: 'Every branch has one number, from folded to grown. It sets the height, and it also draws the lines and lets the labels in, each a little after the one above. Heights are added up from the deepest level outwards, so several branches may open and close at the same time and the rest makes room.',
  behaviours: ['grows', 'one after another', 'makes room', 'folds back'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { TreeThatUnfolds } from '@/components/tree-that-unfolds';

<TreeThatUnfolds
  label="Why we are late"
  open={['We are late']}
  roots={[
    {
      name: 'We are late',
      children: [{ name: 'The car did not start', children: [{ name: 'It is not our car' }] }, { name: 'The bus did' }],
    },
  ]}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the tree for screen readers. Required.' },
    { name: 'roots', type: 'TreeNode[]', does: 'The tree, as { name, children? }. Each name is used once. Required.' },
    { name: 'open', type: 'string[]', does: 'Names of the branches that are open at first.' },
    { name: 'indent', type: 'number', standard: '34', does: 'How far each level moves in, in pixels.' },
    { name: 'row', type: 'number', standard: '44', does: 'Height of a row, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '130', does: 'How quickly a branch grows.' },
    { name: 'damping', type: 'number', standard: '19', does: 'How calmly it arrives.' },
  ],
  options: [
    { prop: 'indent', name: 'Indent', react: 'indent = ', html: 'const indent = ', min: 16, max: 90, step: 1, unit: 'px' },
    { prop: 'row', name: 'Row', react: 'row = ', html: 'const row = ', min: 30, max: 90, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 600, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.tree-room .tree-node:last-child > .tree-label',
  parts: [
    {
      name: 'Words',
      selector: '.tree-label',
      react: ['className="tree-label"', 'const pop = Math.min(1, Math.max(0, late * 1.9 - 0.7));', '.tree-label {'],
      html: ['class="tree-label"', 'const pop = Math.min(1, Math.max(0, late * 1.9 - 0.7));', '.tree-label {'],
    },
    {
      name: 'Branch',
      selector: '.tree-room',
      react: ['<svg className="tree-lines" aria-hidden="true">', "lines[index]!.setAttribute('d',", '.tree-lines path {'],
      html: ['<svg class="tree-lines" aria-hidden="true">', "lines[index].setAttribute('d',", '.tree-lines path {'],
    },
  ],
  keys: [
    { press: 'Arrow up and down', does: 'Go to the row above or below' },
    { press: 'Arrow right', does: 'Opens the branch, and again goes into it' },
    { press: 'Arrow left', does: 'Closes the branch, or goes back to where it grows from' },
    { press: 'Home and End', does: 'Go to the first or the last row' },
    { press: 'Star', does: 'Opens all branches on this level' },
    { press: 'Letters', does: 'Go to the next row that begins with them' },
  ],
  calm: 'With reduced motion on, branches are open or closed at once.',
  cleanUp: 'On unmount it cancels its animation frame and its timer and removes its listeners.',
  mustNotBreak: [
    'It is a real tree to a screen reader, with levels, places and states.',
    'Only one row is in the tab order.',
    'Closing a branch you are in takes the focus to where it grows from.',
    'Folded rows are inert.',
    'A branch remembers what was open in it.',
  ],
  related: ['accordion', 'exploded-view', 'zoom-into-detail'],
};
