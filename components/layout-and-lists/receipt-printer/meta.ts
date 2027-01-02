import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'receipt-printer',
  name: 'Receipt printer',
  exported: 'ReceiptPrinter',
  group: 'Layout and lists',
  sentence: 'A log that prints itself on paper. Tear it off wherever you like and throw the piece away.',
  how: 'The paper is one strip with a place for every line, and the printer pushes it out a line at a time. Paper from a roll remembers the roll, so the end curls most, and a longer strip curls more. Pull at it and the tear starts at your side and runs across. A torn piece rolls itself up as it falls. You can pick it up again and throw it out.',
  behaviours: ['prints line by line', 'curls more the longer it gets', 'tears at any place', 'the piece rolls up and falls', 'cuts itself when it is too long'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { ReceiptPrinter } from '@/components/receipt-printer';

const [lines, setLines] = useState([['Build', 'started']]);

<ReceiptPrinter label="Build log" lines={lines} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the log. Required.' },
    { name: 'lines', type: 'string[][]', does: 'The cells of each line. The last one stands on the right. Add to the end and it prints. Required.' },
    { name: 'onTear', type: '(lines: number) => void', does: 'Runs when paper comes off, with the number of lines on it.' },
    { name: 'plate', type: 'string', standard: "'PAID'", does: 'The word on the red plate.' },
    { name: 'sound', type: 'boolean', standard: 'false', does: 'The printer and the tear. Browsers allow it only after the first press on the page.' },
    { name: 'width', type: 'number', standard: '320', does: 'The widest it gets, in pixels. It shrinks with its parent.' },
    { name: 'pace', type: 'number', standard: '7', does: 'Lines a second.' },
    { name: 'curl', type: 'number', standard: '24', does: 'How tight the roll was. Less curls more.' },
    { name: 'most', type: 'number', standard: '16', does: 'Lines on one strip before it cuts itself.' },
    { name: 'rip', type: 'number', standard: '80', does: 'How far to pull until the paper is through, in pixels.' },
    { name: 'ref', type: '{ print(line), tear(), knock(power), shine(lamp, lift?) }', does: 'Prints one line, tears it off, shakes the paper, and moves the light.' },
  ],
  options: [
    { prop: 'pace', name: 'Pace', react: 'pace = ', html: 'const pace = ', min: 3, max: 30, step: 1 },
    { prop: 'curl', name: 'Roll', react: 'curl = ', html: 'const curl = ', min: 12, max: 90, step: 1, unit: 'px' },
    { prop: 'most', name: 'Longest', react: 'most = ', html: 'const most = ', min: 4, max: 18, step: 1 },
    { prop: 'rip', name: 'Tear', react: 'rip = ', html: 'const rip = ', min: 30, max: 200, step: 5, unit: 'px' },
  ],
  traced: '.till-cut',
  parts: [
    {
      name: 'Paper',
      selector: '.till canvas',
      react: ['<canvas aria-hidden="true" />', 'function paper() {', '.till canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'function paper() {', '.till canvas {'],
    },
    {
      name: 'Red button',
      selector: '.till-cut',
      react: ['className="till-cut"', 'button.style.translate =', '.till-cut {'],
      html: ['class="till-cut"', 'button.style.translate =', '.till-cut {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Goes to the red button' },
    { press: 'Enter or Space', does: 'Tears the paper off' },
  ],
  calm: 'With reduced motion on, the lines are there at once, and a torn piece lies on the floor without falling.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer, removes its listeners, empties the log and gives its shapes back to the graphics card.',
  mustNotBreak: [
    'Every line on the paper is also a line of text in a log, so it is read out.',
    'Every line is printed, also when many come at once.',
    'A piece torn off takes only its own lines.',
    'Everything works without tearing by hand.',
    'When it has nothing to print it asks for no frames.',
  ],
  related: ['toast-stack', 'sortable-list', 'swipe-to-act'],
};
