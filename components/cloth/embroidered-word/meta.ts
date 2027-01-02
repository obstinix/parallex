import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'embroidered-word',
  name: 'Embroidered word',
  exported: 'EmbroideredWord',
  group: 'Cloth',
  sentence: 'A needle sews your words in satin stitch, letter by letter. Change them, and it unpicks what is wrong first.',
  how: 'Each letter is drawn once, out of sight, and worn away from all sides until only the line along its middle is left. The needle follows that line and sews straight across it, from one edge of the letter to the other, so the stitches fan out in the bends. Thread is brightest where the light falls across it and dull where the light runs along it. That is why the shine wanders from letter to letter when you move the pointer.',
  behaviours: ['sews itself', 'unpicks and sews again', 'shines with the light', 'fits the room it has'],
  inputs: ['time', 'pointer'],
  dependencies: [],
  demo: {},
  usage: `import { EmbroideredWord } from '@/components/embroidered-word';

<div style={{ height: 260 }}>
  <EmbroideredWord text="Home, mostly" />
</div>`,
  props: [
    { name: 'text', type: 'string', does: 'What to sew. It breaks the lines itself, so that the letters are as big as they can be. Required.' },
    { name: 'onSewn', type: '() => void', does: 'Runs when the last stitch is in.' },
    { name: 'pace', type: 'number', standard: '420', does: 'How many stitches it sews in a second.' },
    { name: 'thread', type: 'number', standard: '2.7', does: 'How thick the thread is, in pixels, for letters 150 pixels high.' },
    { name: 'shine', type: 'number', standard: '62', does: 'How bright the thread gets in the light, in percent.' },
    { name: 'relief', type: 'number', standard: '3.4', does: 'How far the letters stand off the cloth, in pixels.' },
  ],
  options: [
    { prop: 'pace', name: 'Pace', react: 'pace = ', html: 'const pace = ', min: 40, max: 2400, step: 20 },
    { prop: 'thread', name: 'Thread', react: 'thread = ', html: 'const thread = ', min: 1.8, max: 7, step: 0.1, unit: 'px' },
    { prop: 'shine', name: 'Shine', react: 'shine = ', html: 'const shine = ', min: 0, max: 100, step: 2, unit: '%' },
    { prop: 'relief', name: 'Relief', react: 'relief = ', html: 'const relief = ', min: 0, max: 12, step: 0.2, unit: 'px' },
  ],
  traced: '.sewing canvas',
  parts: [
    {
      name: 'Word',
      selector: '.sewing',
      react: ['<canvas role="img" aria-label={text} />', 'const bones = thin(solid.slice(), ring);', '.sewing {'],
      html: ['<canvas role="img" aria-label="Home, mostly"></canvas>', 'const bones = thin(solid.slice(), ring);', '.sewing {'],
    },
  ],
  keys: [{ press: 'None of its own', does: 'It shows a text. In the example, type in the field' }],
  calm: 'With reduced motion on, the words are there at once, fully sewn.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer and removes its listeners.',
  mustNotBreak: [
    'The parent needs a height. The words are fitted to it.',
    'The words are read as words, at once and in full, not stitch by stitch.',
    'It takes its colour from --thread and its letters from the font of the element.',
    'What is already right stays sewn when the text changes.',
    'At rest it asks for no frames.',
  ],
  related: ['pulled-thread', 'running-stitch', 'typewriter'],
};
