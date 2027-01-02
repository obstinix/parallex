import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'iris',
  name: 'Iris',
  exported: 'Iris',
  group: 'Page transitions',
  sentence: 'The blades of a camera shutter turn shut and open again. Somebody has always blinked.',
  how: 'The opening is a polygon, and each blade is bounded by one of its sides, carried on past the corner. So the blades always fit together, however many there are and however small the hole gets. Turning the polygon while it shrinks is all it takes to make them swing. They close faster than they open.',
  behaviours: ['closes and opens', 'turning blades', 'quick', 'can be called back'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Iris } from '@/components/iris';

const [at, setAt] = useState(0);

<div style={{ height: 480 }}>
  <Iris at={at} pages={photos.map((photo) => <Photo key={photo.id} {...photo} onNext={() => setAt(at + 1)} />)} />
</div>`,
  props: [
    { name: 'pages', type: 'ReactNode[]', does: 'All pages. Only the one you see, and the next during a change, are in the document. Required.' },
    { name: 'at', type: 'number', does: 'Which page to show, counted from 0. Required.' },
    { name: 'onRest', type: '() => void', does: 'Runs when it is open again and the old page is gone.' },
    { name: 'blades', type: 'number', standard: '9', does: 'How many blades there are.' },
    { name: 'time', type: 'number', standard: '0.3', does: 'Seconds it takes to close. Opening takes half as long again.' },
    { name: 'hold', type: 'number', standard: '0.09', does: 'Seconds it stays shut.' },
    { name: 'twist', type: 'number', standard: '74', does: 'How far the blades turn, in degrees.' },
  ],
  options: [
    { prop: 'blades', name: 'Blades', react: 'blades = ', html: 'const blades = ', min: 5, max: 18, step: 1 },
    { prop: 'time', name: 'Time', react: 'time = ', html: 'const time = ', min: 0.1, max: 2.5, step: 0.05, unit: 's' },
    { prop: 'hold', name: 'Hold', react: 'hold = ', html: 'const hold = ', min: 0.01, max: 0.9, step: 0.01, unit: 's' },
    { prop: 'twist', name: 'Twist', react: 'twist = ', html: 'const twist = ', min: 5, max: 260, step: 1, unit: '°' },
  ],
  traced: '.iris-blades',
  parts: [
    {
      name: 'Blades',
      selector: '.iris-blades',
      react: ['<svg className="iris-blades" aria-hidden="true" />', 'const corner = (i: number) => {', '.iris-blades path {'],
      html: ['<svg class="iris-blades" aria-hidden="true"></svg>', 'const corner = (i) => {', '.iris-blades path {'],
    },
    {
      name: 'Page',
      selector: '.iris-page',
      react: ['className="iris-page"', 'function light() {', '.iris-page {'],
      html: ['class="iris-page"', 'function light() {', '.iris-page {'],
    },
  ],
  keys: [{ press: 'Enter or Space', does: 'On a button in the page, changes it. Focus goes along to the new page' }],
  calm: 'With reduced motion on, the pages change at once and the blades stay out of sight.',
  cleanUp: 'On unmount it cancels its animation frame and removes the blades it made.',
  mustNotBreak: [
    'Shut means shut. There is no pinhole when the pages are exchanged.',
    'Pressed twice, it goes straight to the last page you asked for.',
    'The corners are free when it is open, at any shape of window.',
    'The page you are leaving is inert at once.',
    'Keyboard focus lands in the new page.',
  ],
  related: ['opening-mask', 'curtain', 'filings-wipe'],
};
