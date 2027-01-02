import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'pocket',
  name: 'Pocket',
  exported: 'Pocket',
  group: 'Cloth',
  sentence: 'Cards in a stitched leather pocket. They rise as the pointer nears, come out by drag, and drop back in.',
  how: 'The pocket is two pictures, one behind the cards and one in front of them, and a card is always between them or over both. It may only change places above the rim, where nothing covers it, so it never passes through the leather. The leather bulges with what it holds. Take a card out, and the mouth closes a little, the seams move in, and the highlight goes flat.',
  behaviours: ['rises near the pointer', 'drag out and back in', 'bulges with what it holds', 'remembers where you put a card'],
  inputs: ['pointer', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Pocket } from '@/components/pocket';

const cards = [
  { id: 'ticket', name: 'Bus ticket', width: 132, height: 206, content: <Ticket /> },
  { id: 'photo', name: 'Photo of the cat', width: 150, height: 172, content: <Photo /> },
];

<div style={{ height: 560 }}>
  <Pocket label="In the pocket" cards={cards} onOut={(ids) => console.log(ids)} />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the list for screen readers. Required.' },
    { name: 'cards', type: 'PocketCard[]', does: 'What is in it: an id, a name, a width and a height in pixels, and what it looks like. Required.' },
    { name: 'onOut', type: '(ids: string[]) => void', does: 'Says which cards are out.' },
    { name: 'peek', type: 'number', standard: '44', does: 'How far the cards look out, in pixels.' },
    { name: 'rise', type: 'number', standard: '52', does: 'How much further they come up under the pointer, in pixels.' },
    { name: 'bulge', type: 'number', standard: '70', does: 'How thick the full pocket gets, in percent.' },
    { name: 'stiffness', type: 'number', standard: '210', does: 'How hard the cards are pulled to their place.' },
    { name: 'damping', type: 'number', standard: '17', does: 'How soon they come to rest.' },
  ],
  options: [
    { prop: 'peek', name: 'Peek', react: 'peek = ', html: 'const peek = ', min: 10, max: 110, step: 2, unit: 'px' },
    { prop: 'rise', name: 'Rise', react: 'rise = ', html: 'const rise = ', min: 0, max: 130, step: 2, unit: 'px' },
    { prop: 'bulge', name: 'Bulge', react: 'bulge = ', html: 'const bulge = ', min: 0, max: 130, step: 5, unit: '%' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 40, max: 600, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 5, max: 40, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.pocket-card',
  parts: [
    {
      name: 'Card',
      selector: '.pocket-card',
      react: ['className="pocket-card"', 'card.element.style.transform = ', '.pocket-card {'],
      html: ['<li class="pocket-card"', 'card.element.style.transform = ', '.pocket-card {'],
    },
    {
      name: 'Leather',
      selector: '.pocket-front',
      react: ['<canvas className="pocket-front" aria-hidden="true" />', 'const shape = hide(swell);', '.pocket-front {'],
      html: ['<canvas class="pocket-front" aria-hidden="true"></canvas>', 'const shape = hide(swell);', '.pocket-front {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'From card to card' },
    { press: 'Enter or Space', does: 'Takes a card out, or puts it back' },
  ],
  calm: 'With reduced motion on, the cards are at once where they belong, in the pocket or out of it.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer and removes its listeners.',
  mustNotBreak: [
    'The parent needs a height. The pocket is fitted to it.',
    'Every card is a real button that says whether it is out.',
    'A card changes sides only above the rim, never through the leather.',
    'A card stays where you drop it, unless you drop it over the pocket.',
    'At rest it asks for no frames.',
  ],
  related: ['buttoned-flap', 'snap-to-target', 'stack'],
};
