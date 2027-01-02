import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'helix',
  name: 'Helix',
  exported: 'Helix',
  group: 'Gallery',
  sentence: 'Twenty-six signal flags wound round a mast. Turn it, and they climb past you one after the other.',
  how: 'Each flag stands a fixed angle round and a fixed step up from the one before it. So turning the mast and moving along the list are the same thing, and one number does both. The flags are tied to the mast by their edge, and the speed of the turn is the wind that bends them.',
  behaviours: ['drag to turn', 'climbs a spiral', 'snaps to one', 'bends with speed'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Helix } from '@/components/helix';

<div style={{ height: 560 }}>
  <Helix label="Signal flags" items={[{ name: 'Kilo', text: 'I wish to talk to you.', picture: <KiloFlag /> }]} />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names it for screen readers. Required.' },
    { name: 'items', type: '{ name: string; text: string; picture: ReactNode }[]', does: 'What hangs on the mast, from the bottom up. Required.' },
    { name: 'start', type: 'number', standard: '10', does: 'Which one faces you at first, counted from 0.' },
    { name: 'turn', type: 'number', standard: '38', does: 'Angle from one to the next, in degrees.' },
    { name: 'rise', type: 'number', standard: '30', does: 'Step from one to the next, in pixels.' },
    { name: 'grip', type: 'number', standard: '0.011', does: 'How many pass for each pixel you drag.' },
    { name: 'stiffness', type: 'number', standard: '90', does: 'How hard the nearest one is pulled to the front.' },
    { name: 'damping', type: 'number', standard: '17', does: 'How soon it settles.' },
  ],
  options: [
    { prop: 'turn', name: 'Turn', react: 'turn = ', html: 'const turn = ', min: 5, max: 120, step: 1, unit: '°' },
    { prop: 'rise', name: 'Rise', react: 'rise = ', html: 'const rise = ', min: 5, max: 140, step: 1, unit: 'px' },
    { prop: 'grip', name: 'Grip', react: 'grip = ', html: 'const grip = ', min: 0.002, max: 0.05, step: 0.001 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 10, max: 400, step: 5 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 50, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.mast-item:nth-of-type(12)',
  parts: [
    {
      name: 'Flags',
      selector: '.mast-item',
      react: ['className="mast-item"', 'const angle = off * turn;', '.mast-item {'],
      html: ['class="mast-item"', 'const angle = off * turn;', '.mast-item {'],
    },
    {
      name: 'Text',
      selector: '.mast-text',
      react: ['<p className="mast-text" aria-hidden="true">', '.mast-text {'],
      html: ['<p class="mast-text" aria-hidden="true">', '.mast-text {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Go to the next one or the one before' },
    { press: 'Page up and Page down', does: 'Go five further' },
    { press: 'Home and End', does: 'Go to the first or the last' },
  ],
  calm: 'With reduced motion on, the next one is in front at once and nothing flutters.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The one in front faces you squarely when it rests.',
    'Name and text are read out as the value, so nothing depends on seeing it.',
    'A tap on the left or right half goes one further. Dragging is not needed.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'The parent gives it a height.',
  ],
  related: ['coverflow', 'coupled-carousel', 'ring'],
};
