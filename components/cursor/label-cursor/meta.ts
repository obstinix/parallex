import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'label-cursor',
  name: 'Label cursor',
  exported: 'LabelCursor',
  group: 'Cursor',
  sentence: 'A luggage tag hangs from your pointer and says what you are over. Move quickly and it swings.',
  how: 'The tag is a pendulum. Its string is tied to a point that follows the pointer, and every time that point speeds up or slows down, the tag is thrown the other way. Gravity brings it back. Any element with a data-label gets the tag, and when there is nothing to say the string is pulled in.',
  behaviours: ['follows the pointer', 'swings', 'names things', 'works with the focus'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { LabelCursor } from '@/components/label-cursor';

<LabelCursor>
  <button aria-label="Tenon saw" data-label="Tenon saw" data-note="Ines has it">
    <SawDrawing />
  </button>
</LabelCursor>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'Your content. Give an element data-label, and data-note for a second line. Required.' },
    { name: 'string', type: 'number', standard: '34', does: 'Length of the string, in pixels.' },
    { name: 'gravity', type: 'number', standard: '2600', does: 'How hard the tag wants to hang straight.' },
    { name: 'friction', type: 'number', standard: '5.5', does: 'How soon it stops swinging.' },
    { name: 'grip', type: 'number', standard: '620', does: 'How closely the knot follows the pointer.' },
  ],
  options: [
    { prop: 'string', name: 'String', react: 'string = ', html: 'const string = ', min: 12, max: 120, step: 2, unit: 'px' },
    { prop: 'gravity', name: 'Gravity', react: 'gravity = ', html: 'const gravity = ', min: 200, max: 9000, step: 50 },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.2, max: 14, step: 0.1 },
    { prop: 'grip', name: 'Grip', react: 'grip = ', html: 'const grip = ', min: 60, max: 3000, step: 20 },
  ],
  traced: '.tagged-tag span',
  parts: [
    {
      name: 'Tag',
      selector: '.tagged-tag span',
      react: ['<div className="tagged-tag" aria-hidden="true">', 'turn = Math.max(-1.25, Math.min(1.25, turn + swing * seconds));', '.tagged-tag span {'],
      html: ['<div class="tagged-tag" aria-hidden="true">', 'turn = Math.max(-1.25, Math.min(1.25, turn + swing * seconds));', '.tagged-tag span {'],
    },
    {
      name: 'String',
      selector: '.tagged-tag i',
      react: ['<i />', '.tagged-tag i {'],
      html: ['<i></i>', '.tagged-tag i {'],
    },
  ],
  keys: [{ press: 'Tab', does: 'Hangs the tag from the focused element' }],
  calm: 'With reduced motion on, the tag hangs straight and is there at once.',
  cleanUp: 'On unmount it cancels its animation frame and its timer, and removes its listeners.',
  mustNotBreak: [
    'The tag is an extra. Each element also carries its name for screen readers.',
    'It never takes a pointer event, so what is under it can be pressed.',
    'On a touch screen a tap shows it.',
    'It is there for the keyboard as well.',
    'When it hangs still, no frame runs.',
  ],
  related: ['snap-to-target', 'trail-with-mass', 'magnifier'],
};
