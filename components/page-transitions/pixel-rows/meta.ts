import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'pixel-rows',
  name: 'Pixel rows',
  exported: 'PixelRows',
  group: 'Page transitions',
  sentence: 'The next page is knitted over the last one, row by row, there and back. Going back unravels it.',
  how: 'The new page lies on top and is cut by a clip path made of squares. Each row grows from one side, the next from the other, and a few are always under way at once. At the end of a row every square has its own small lead or delay, always the same one, so unravelling takes out the very stitches that were put in.',
  behaviours: ['row by row', 'there and back', 'ragged edge', 'runs backwards exactly'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { PixelRows } from '@/components/pixel-rows';

const [at, setAt] = useState(0);

<div style={{ height: 480 }}>
  <PixelRows at={at} pages={[<Left onNext={() => setAt(1)} />, <Right onBack={() => setAt(0)} />]} />
</div>`,
  props: [
    { name: 'pages', type: 'ReactNode[]', does: 'All pages. The one with the higher number is knitted over the other. Required.' },
    { name: 'at', type: 'number', does: 'Which page to show, counted from 0. Required.' },
    { name: 'onRest', type: '() => void', does: 'Runs when the last stitch is in and the old page is gone.' },
    { name: 'size', type: 'number', standard: '16', does: 'Side of a square, in pixels.' },
    { name: 'time', type: 'number', standard: '1.5', does: 'Seconds for the whole page.' },
    { name: 'lanes', type: 'number', standard: '14', does: 'How many rows are under way at once.' },
    { name: 'ragged', type: 'number', standard: '9', does: 'How uneven the end of a row is, in squares.' },
  ],
  options: [
    { prop: 'size', name: 'Square', react: 'size = ', html: 'const size = ', min: 8, max: 72, step: 1, unit: 'px' },
    { prop: 'time', name: 'Time', react: 'time = ', html: 'const time = ', min: 0.3, max: 5, step: 0.1, unit: 's' },
    { prop: 'lanes', name: 'Rows at once', react: 'lanes = ', html: 'const lanes = ', min: 3, max: 60, step: 1 },
    { prop: 'ragged', name: 'Ragged', react: 'ragged = ', html: 'const ragged = ', min: 3, max: 40, step: 1 },
  ],
  traced: '.rows-front',
  parts: [
    {
      name: 'Fresh stitches',
      selector: '.rows-front',
      react: ['<svg className="rows-front" aria-hidden="true">', 'fresh += cell(column, 1);', '.rows-front {'],
      html: ['<svg class="rows-front" aria-hidden="true">', 'fresh += cell(column, 1);', '.rows-front {'],
    },
    {
      name: 'Page',
      selector: '.rows-page',
      react: ['className="rows-page"', 'over.style.clipPath =', '.rows-page {'],
      html: ['class="rows-page"', 'over.style.clipPath =', '.rows-page {'],
    },
  ],
  keys: [{ press: 'Enter or Space', does: 'On a button in the page, changes it. Focus goes along to the new page' }],
  calm: 'With reduced motion on, the pages change at once.',
  cleanUp: 'On unmount it cancels its animation frame and clears the edge.',
  mustNotBreak: [
    'The pages are never copied or drawn on a canvas. Text stays text.',
    'Called back halfway, it takes out the same squares in the opposite order.',
    'There are no hairlines between the rows.',
    'The page you are leaving is inert at once.',
    'Keyboard focus lands in the new page.',
  ],
  related: ['filings-wipe', 'blinds', 'dissolve-and-reform'],
};
