import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'carrying-cursor',
  name: 'Cursor that carries an item',
  exported: 'CarryingCursor',
  group: 'Cursor',
  sentence: 'Press a thing and your pointer has it. It swings as you carry it, and goes where it belongs.',
  how: 'The thing follows your hand from the spot where you took it, on a spring, and leans with its speed as if it hung there. You can drag it, or press once, move freely and press again, which is easier for many people. Near a place that takes it the place lights up. Anywhere else it goes back.',
  behaviours: ['pick up and put down', 'drag or click twice', 'swings', 'snaps to its place'],
  inputs: ['pointer', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { CarryingCursor } from '@/components/carrying-cursor';

<CarryingCursor
  label="Put the cutlery away"
  items={[{ id: 'fork', name: 'The fork', picture: <Fork /> }]}
  places={[{ id: 'left', name: 'the left slot', takes: ['fork'], picture: <ForkOutline /> }]}
  onPlace={(item, place) => save(item, place)}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Says what there is to do. Required.' },
    { name: 'items', type: '{ id: string; name: string; picture: ReactNode }[]', does: 'What can be carried. Required.' },
    { name: 'places', type: '{ id: string; name: string; takes: string[]; picture?: ReactNode }[]', does: 'Where it can go, and which items each place takes. Required.' },
    { name: 'onPlace', type: '(item: string, place: string) => void', does: 'Runs when an item has been put in a place.' },
    { name: 'stiffness', type: 'number', standard: '340', does: 'How closely the item follows your hand.' },
    { name: 'damping', type: 'number', standard: '27', does: 'How soon it settles.' },
    { name: 'swing', type: 'number', standard: '0.05', does: 'How much it leans with its speed.' },
    { name: 'lift', type: 'number', standard: '1.08', does: 'How much larger it is while you carry it.' },
  ],
  options: [
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 40, max: 1200, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 80, step: 1 },
    { prop: 'swing', name: 'Swing', react: 'swing = ', html: 'const swing = ', min: 0.01, max: 0.3, step: 0.01 },
    { prop: 'lift', name: 'Lift', react: 'lift = ', html: 'const lift = ', min: 1.01, max: 1.6, step: 0.01 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.carry-item',
  parts: [
    {
      name: 'Item',
      selector: '.carry-item',
      react: ['className="carry-item"', 'const lean = thing === held ? Math.max(-38, Math.min(38, thing.vx * swing)) : 0;', '.carry-item {'],
      html: ['class="carry-item"', 'const lean = thing === held ? Math.max(-38, Math.min(38, thing.vx * swing)) : 0;', '.carry-item {'],
    },
    {
      name: 'Places',
      selector: '.carry-places .carry-place',
      react: ['data-takes={place.takes.join(\' \')}', "place.toggleAttribute('data-fits', held !== null && fits(held, place));", '.carry-place {'],
      html: ['data-takes="${id}"', "place.toggleAttribute('data-fits', held !== null && fits(held, place));", '.carry-place {'],
    },
  ],
  keys: [
    { press: 'Space or Enter on an item', does: 'Picks it up, and puts it down again' },
    { press: 'Arrow keys while carrying', does: 'Go from one free place to the next' },
    { press: 'Escape', does: 'Puts it back' },
  ],
  calm: 'With reduced motion on, the item stays exactly with your hand and does not swing.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'Dragging is never the only way. Two presses do the same, and so do the keys.',
    'You hold an item where you took it.',
    'Each step is said to screen readers: what you carry, where you are, where it went.',
    'A wrong place refuses, and the item returns to where it came from.',
    'Items stay focusable in every place.',
  ],
  related: ['sortable-list', 'snap-to-target', 'label-cursor'],
};
