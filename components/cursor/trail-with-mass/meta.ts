import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'trail-with-mass',
  name: 'Trail with mass',
  exported: 'TrailWithMass',
  group: 'Cursor',
  sentence: 'Your pointer is a kite, and its tail has weight. It hangs, it follows, and it cracks when you turn.',
  how: 'The tail is a line of knots that fall, are blown sideways, and must all keep their distance from the next one. Only the first knot knows about the pointer. The curve, the lag and the whip at the end are what is left over when those three rules are applied 180 times a second.',
  behaviours: ['follows the pointer', 'a chain with weight', 'blown by wind', 'hangs at rest'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { TrailWithMass } from '@/components/trail-with-mass';

<div style={{ height: 480 }}>
  <TrailWithMass label="Kite" head={<Kite />} link={<Bow />} />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names what flies, for screen readers. Required.' },
    { name: 'head', type: 'ReactNode', does: 'What follows the pointer. Its middle sits on the line. Required.' },
    { name: 'link', type: 'ReactNode', does: 'What is tied to the tail, drawn once for each link. Required.' },
    { name: 'links', type: 'number', standard: '9', does: 'How many there are.' },
    { name: 'apart', type: 'number', standard: '34', does: 'Distance between two of them, in pixels.' },
    { name: 'gravity', type: 'number', standard: '900', does: 'How heavy the tail is, in pixels a second squared.' },
    { name: 'wind', type: 'number', standard: '-520', does: 'How hard it is blown. Below 0 blows to the left.' },
    { name: 'drag', type: 'number', standard: '1.5', does: 'How much the air slows it.' },
    { name: 'pull', type: 'number', standard: '46', does: 'How closely the head follows the pointer.' },
  ],
  options: [
    { prop: 'apart', name: 'Apart', react: 'apart = ', html: 'const apart = ', min: 10, max: 80, step: 1, unit: 'px' },
    { prop: 'gravity', name: 'Gravity', react: 'gravity = ', html: 'const gravity = ', min: 20, max: 5000, step: 20 },
    { prop: 'drag', name: 'Drag', react: 'drag = ', html: 'const drag = ', min: 0.2, max: 12, step: 0.1 },
    { prop: 'pull', name: 'Pull', react: 'pull = ', html: 'const pull = ', min: 5, max: 400, step: 1 },
  ],
  traced: '.trail-link:nth-of-type(9)',
  parts: [
    {
      name: 'Head',
      selector: '.trail-head > *',
      react: ['className="trail-head"', 'Object.assign(knots[0]!, { x: lead.x, y: lead.y });', '.trail-head {'],
      html: ['class="trail-head"', 'Object.assign(knots[0], { x: lead.x, y: lead.y });', '.trail-head {'],
    },
    {
      name: 'Tail',
      selector: '.trail-link > *',
      react: ['className="trail-link"', 'const much = (far - long) / far;', '.trail path {'],
      html: ['class="trail-link"', 'const much = (far - long) / far;', '.trail path {'],
    },
  ],
  keys: [{ press: 'Arrow keys', does: 'Fly it 70 pixels that way' }],
  calm: 'With reduced motion on, it is where you point at once, with the tail already hanging.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The real pointer stays visible and keeps working.',
    'Nothing in it takes a pointer event.',
    'On a touch screen a tap sends it there, and a swipe still scrolls the page.',
    'The tail keeps its length, however fast you are.',
    'When the tail hangs still, no frame runs.',
  ],
  related: ['label-cursor', 'wake', 'words-on-a-path'],
};
