import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'pulled-thread',
  name: 'Pulled thread',
  exported: 'PulledThread',
  group: 'Cloth',
  sentence: 'One loose thread hangs from a knitted word. Pull it, and the word comes undone. Let go, and it knits itself again.',
  how: 'The word is laid out in rows of stitches, and the rows are put end to end, one from the left and the next from the right, as a knitter would. That makes it one long thread. The thread you hold has a length. Pull further than that, and it takes what is missing from the next stitch, which is why it runs to and fro along the rows and only while you pull.',
  behaviours: ['unravels while you pull', 'goes back by itself', 'hangs and swings', 'follows the pointer'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { PulledThread } from '@/components/pulled-thread';

<div style={{ height: 420 }}>
  <PulledThread word="warm" label="Loose thread" onUnravel={(share) => console.log(share)} />
</div>`,
  props: [
    { name: 'word', type: 'string', does: 'The word to knit. Short ones get bigger letters. Required.' },
    { name: 'label', type: 'string', does: 'Names the end of the thread for screen readers. Required.' },
    { name: 'onUnravel', type: '(share: number) => void', does: 'Says how much is undone, from 0 to 1.' },
    { name: 'stitch', type: 'number', standard: '13', does: 'Width of a stitch, in pixels. It gets smaller by itself on a phone.' },
    { name: 'give', type: 'number', standard: '0.55', does: 'How much thread one stitch gives, in pixels. Less, and it comes undone faster.' },
    { name: 'pace', type: 'number', standard: '620', does: 'How many stitches it knits in a second.' },
    { name: 'crimp', type: 'number', standard: '5', does: 'How curly the thread stays after it was knitted, in pixels.' },
    { name: 'weight', type: 'number', standard: '24', does: 'How heavy it hangs.' },
  ],
  options: [
    { prop: 'stitch', name: 'Stitch', react: 'stitch = ', html: 'const stitch = ', min: 8, max: 26, step: 1, unit: 'px' },
    { prop: 'give', name: 'Give', react: 'give = ', html: 'const give = ', min: 0.15, max: 4, step: 0.05, unit: 'px' },
    { prop: 'pace', name: 'Pace', react: 'pace = ', html: 'const pace = ', min: 60, max: 3000, step: 20 },
    { prop: 'crimp', name: 'Crimp', react: 'crimp = ', html: 'const crimp = ', min: 0, max: 16, step: 1, unit: 'px' },
    { prop: 'weight', name: 'Weight', react: 'weight = ', html: 'const weight = ', min: 4, max: 90, step: 2 },
  ],
  traced: '.wool-end',
  parts: [
    {
      name: 'End of the thread',
      selector: '.wool-end',
      react: ['className="wool-end"', 'hand = { x: X[links]!', '.wool-end {'],
      html: ['<div class="wool-end"', 'hand = { x: X[links]', '.wool-end {'],
    },
    {
      name: 'Word',
      selector: '.wool canvas',
      react: ['<canvas role="img" aria-label={word} />', 'if (over > 0) gone = Math.min(stitches.length', '.wool canvas {'],
      html: ['<canvas role="img" aria-label="warm"></canvas>', 'if (over > 0) gone = Math.min(stitches.length', '.wool canvas {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'A twentieth of the word, undone or knitted again' },
    { press: 'End and Home', does: 'All of it undone, and whole again' },
    { press: 'Leave it', does: 'It knits itself again' },
  ],
  calm: 'With reduced motion on, the word is at once as whole as you left it, and the thread hangs still.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer and removes its listeners.',
  mustNotBreak: [
    'The parent needs a height. The word is fitted to it.',
    'The word is read as a word, whatever state it is in.',
    'Slack in the thread undoes nothing. Only a pull does.',
    'It knits again only after you let go.',
    'At rest it asks for no frames.',
  ],
  related: ['words-on-a-path', 'embroidered-word', 'dissolve-and-reform'],
};
