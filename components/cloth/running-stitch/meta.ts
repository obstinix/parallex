import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'running-stitch',
  name: 'Running stitch',
  exported: 'RunningStitch',
  group: 'Cloth',
  sentence: 'A seam that closes as the value rises. The thread goes in and out, and the last stitches are still loose.',
  how: 'The value is the place of the needle. Behind it the two edges touch, ahead of it they stand apart in the shape of a wound, and in between they are on their way. Half of each stitch is drawn under the felt and half over it, which is all it takes to see a thread go in and out. The needle follows the value on a spring, so a download that comes in jumps still looks like sewing.',
  behaviours: ['shows progress', 'closes and opens', 'follows a value', 'trembles'],
  inputs: ['time'],
  dependencies: [],
  demo: {},
  usage: `import { RunningStitch } from '@/components/running-stitch';

<RunningStitch label="Uploading the pictures" value={done / total} />`,
  props: [
    { name: 'value', type: 'number', does: 'How much is done, from 0 to 1. Required.' },
    { name: 'label', type: 'string', does: 'Says what is going on, for screen readers. Required.' },
    { name: 'height', type: 'number', standard: '170', does: 'Height of the strip, in pixels. It takes the whole width.' },
    { name: 'stitches', type: 'number', standard: '13', does: 'How many there are.' },
    { name: 'gap', type: 'number', standard: '74', does: 'How far the edges stand apart where nothing is sewn, in pixels.' },
    { name: 'slack', type: 'number', standard: '15', does: 'How loose the last stitches are, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '62', does: 'How hard the needle is pulled to the value.' },
    { name: 'damping', type: 'number', standard: '12', does: 'How soon it comes to rest.' },
  ],
  options: [
    { prop: 'stitches', name: 'Stitches', react: 'stitches = ', html: 'const stitches = ', min: 5, max: 34, step: 1 },
    { prop: 'gap', name: 'Gap', react: 'gap = ', html: 'const gap = ', min: 16, max: 130, step: 2, unit: 'px' },
    { prop: 'slack', name: 'Slack', react: 'slack = ', html: 'const slack = ', min: 0, max: 40, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 8, max: 260, step: 2 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 30, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.seam canvas',
  parts: [
    {
      name: 'Seam',
      selector: '.seam',
      react: ['role="progressbar"', 'const made = createSeam(root.current!', '.seam {'],
      html: ['role="progressbar"', 'const seam = createSeam(', '.seam {'],
    },
  ],
  keys: [{ press: 'None of its own', does: 'It shows a value. Put the control that changes it beside it' }],
  calm: 'With reduced motion on, the seam is at once as far as the value says, and nothing trembles.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer and removes its listener.',
  mustNotBreak: [
    'It is a progress bar to assistive technology, with a name and a value from 0 to 100.',
    'The value may go back. The seam opens again.',
    'What you put behind it shows through the gap.',
    'It takes its two colours from --cloth and --thread.',
    'At rest it asks for no frames.',
  ],
  related: ['honest-progress', 'zip', 'tearing-cloth'],
};
