import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'tearing-cloth',
  name: 'Tearing cloth',
  exported: 'TearingCloth',
  group: 'Cloth',
  sentence: 'Real cloth over whatever you like. Pull, and it rips along its threads. Then sew it up, and the seam stays.',
  how: 'A few thousand points hang together by their threads. A whole thread holds until it is twice its length, and at the tip of a tear it gives at a third more, so a rip goes on more easily than it starts. Each pull has only as much rip in it as the hand has travelled, and nothing breaks once you let go. The point at the end of a broken thread is split in two, so nothing disappears, and because every rip remembers its path, sewing only has to walk back along it.',
  behaviours: ['resists before it rips', 'hangs and swings', 'can be sewn up', 'covers what is behind it', 'drops after four good pulls'],
  inputs: ['pointer', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { useRef } from 'react';
import { type ClothHandle, TearingCloth } from '@/components/tearing-cloth';

const cloth = useRef<ClothHandle>(null);

<TearingCloth
  ref={cloth}
  label="Denim, printed: Coming soon"
  draw={(brush, width, height) => {
    brush.fillStyle = 'white';
    brush.font = '600 80px sans-serif';
    brush.fillText('Coming soon', 40, height - 60);
  }}
>
  <YourPage />
</TearingCloth>
<button type="button" onClick={() => cloth.current?.tear()}>Tear it</button>`,
  props: [
    { name: 'label', type: 'string', does: 'Says what the cloth shows, for screen readers. Required.' },
    { name: 'draw', type: '(brush, width, height) => void', does: 'Prints on the cloth. You get a 2D canvas brush and the size in pixels.' },
    { name: 'children', type: 'ReactNode', does: 'What is behind it. It can be used through a hole.' },
    { name: 'ref', type: 'Ref<{ tear, sew }>', does: 'Two calls, for your buttons: tear it, and sew it up again.' },
    { name: 'onOpen', type: '(share: number) => void', does: 'Says how much is open, from 0 to 1.' },
    { name: 'onState', type: '(state) => void', does: 'Whole, torn, open or sewing.' },
    { name: 'begun', type: 'boolean', standard: 'true', does: 'Starts with a small tear and one loose thread, as an invitation.' },
    { name: 'strength', type: 'number', standard: '105', does: 'How far a thread stretches before it breaks, in percent.' },
    { name: 'weave', type: 'number', standard: '2.1', does: 'How thick the threads are, in pixels.' },
    { name: 'weight', type: 'number', standard: '14', does: 'How heavy it hangs, in ounces, as denim is sold.' },
    { name: 'wind', type: 'number', standard: '3', does: 'How much it moves while you are near, in Beaufort.' },
    { name: 'fray', type: 'number', standard: '40', does: 'How long the loose threads at the edge can get, in pixels.' },
  ],
  options: [
    { prop: 'strength', name: 'Strength', react: 'strength = ', html: 'const strength = ', min: 45, max: 260, step: 5, unit: '%' },
    { prop: 'weave', name: 'Weave', react: 'weave = ', html: 'const weave = ', min: 1.4, max: 7, step: 0.1, unit: 'px' },
    { prop: 'weight', name: 'Weight', react: 'weight = ', html: 'const weight = ', min: 3, max: 50, step: 1, unit: 'oz' },
    { prop: 'wind', name: 'Wind', react: 'wind = ', html: 'const wind = ', min: 0, max: 12, step: 1, unit: 'Bft' },
    { prop: 'fray', name: 'Fray', react: 'fray = ', html: 'const fray = ', min: 8, max: 96, step: 2, unit: 'px' },
  ],
  traced: '.cloth canvas',
  parts: [
    {
      name: 'Cloth',
      selector: '.cloth canvas',
      react: ['<canvas role="img" aria-label={label} />', 'const made = createCloth(root.current!', '.cloth canvas {'],
      html: ['<canvas role="img" aria-label="Denim', 'const cloth = createCloth(', '.cloth canvas {'],
    },
  ],
  keys: [
    { press: 'Your own buttons', does: 'A keyboard cannot pull, so give it two buttons that call tear and sew' },
  ],
  calm: 'With reduced motion on, a tear is there at once and closes at once. It does not breathe or swing.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer and removes its listeners.',
  mustNotBreak: [
    'The parent needs a height. The cloth fills it.',
    'What is behind it cannot be focused while the cloth is whole.',
    'A vertical swipe on a phone scrolls the page, and a sideways pull tears.',
    'Without WebGL it is a flat print, and the two calls still uncover and cover.',
    'When it has come to rest it stops asking for frames.',
  ],
  related: ['curtain', 'dissolve-and-reform', 'opening-mask'],
};
