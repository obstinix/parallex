import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'segmented-control',
  name: 'Segmented control',
  exported: 'SegmentedControl',
  group: 'Buttons and switches',
  sentence: 'Four strengths of tea. Press one or push the thumb there, and the milk goes in as it moves.',
  how: 'The thumb is a second copy of the whole row in other colours, seen through a rounded window. Moving the window is all there is to it, so a letter that is half covered is half light and half dark. It also says where it is between two options, and that mixes the tea. Push it against the end and it gets squashed.',
  behaviours: ['drag or press', 'cuts letters cleanly', 'squashes at the ends', 'reports its way'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SegmentedControl } from '@/components/segmented-control';

const [view, setView] = useState('Week');

<SegmentedControl label="View" options={['Day', 'Week', 'Month']} value={view} onChange={setView} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the choice for screen readers. Required.' },
    { name: 'options', type: 'string[]', does: 'The choices, two to five of them. Required.' },
    { name: 'value', type: 'string', does: 'The one that is chosen. Required.' },
    { name: 'onChange', type: '(value: string) => void', does: 'Runs when another one is chosen. Required.' },
    { name: 'onMove', type: '(place: number) => void', does: 'Runs on every frame that moves. 1.5 is halfway between the second and the third.' },
    { name: 'stiffness', type: 'number', standard: '300', does: 'How hard the thumb is pulled to its place.' },
    { name: 'damping', type: 'number', standard: '26', does: 'How soon it settles.' },
    { name: 'squash', type: 'number', standard: '0.5', does: 'How much it gives at the ends.' },
  ],
  options: [
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 900, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 70, step: 1 },
    { prop: 'squash', name: 'Squash', react: 'squash = ', html: 'const squash = ', min: 0.1, max: 1.5, step: 0.1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.segments-thumb',
  parts: [
    {
      name: 'Thumb',
      selector: '.segments',
      react: ['<div className="segments-thumb" aria-hidden="true">', 'thumb.style.clipPath =', '.segments-thumb {'],
      html: ['<div class="segments-thumb" aria-hidden="true">', 'thumb.style.clipPath =', '.segments-thumb {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Goes to the chosen one' },
    { press: 'Arrow keys', does: 'Choose the next or the one before' },
  ],
  calm: 'With reduced motion on, the thumb is at the new place at once. Dragging still works.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'They are real radio buttons. Forms, labels and screen readers work as usual.',
    'The thumb fits exactly over its option at any width.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'Let go between two, and the nearer one is chosen.',
    'The second copy of the words is hidden from screen readers.',
  ],
  related: ['travelling-tabs', 'polarity-switch', 'volume'],
};
