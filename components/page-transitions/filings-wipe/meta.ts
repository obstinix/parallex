import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'filings-wipe',
  name: 'Filings wipe',
  exported: 'FilingsWipe',
  group: 'Page transitions',
  sentence: 'A curtain of iron filings waits at the edge. Change the page, and it is swept across with the next one behind it.',
  how: 'Both pages lie on top of each other, and one edge decides where the old one ends and the new one begins. The filings are pulled across, each on its own spring, and the edge is wherever their middle is, so the swarm always hides it. Afterwards they rest on the far side, which is why the next change comes from there.',
  behaviours: ['covers the change', 'sweeps across', 'goes back the other way', 'can be interrupted'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { FilingsWipe } from '@/components/filings-wipe';

const [at, setAt] = useState(0);

<div style={{ height: 480 }}>
  <FilingsWipe at={at} pages={[<Summer onLeave={() => setAt(1)} />, <Winter onLeave={() => setAt(0)} />]} />
</div>`,
  props: [
    { name: 'pages', type: 'ReactNode[]', does: 'The pages. Each should fill its box and have a background. Required.' },
    { name: 'at', type: 'number', does: 'Which one to show. Changing it starts the wipe. Required.' },
    { name: 'time', type: 'number', standard: '0.95', does: 'Seconds the seam takes to cross.' },
    { name: 'count', type: 'number', standard: '4600', does: 'How many filings there are.' },
    { name: 'spread', type: 'number', standard: '62', does: 'Width of the swarm on either side of the seam, in pixels.' },
    { name: 'storm', type: 'number', standard: '1', does: 'How wild the swarm is. 0 makes a straight curtain.' },
    { name: 'onRest', type: '() => void', does: 'Runs when the new page is there in full.' },
  ],
  options: [
    { prop: 'time', name: 'Time', react: 'time = ', html: 'const time = ', min: 0.2, max: 4, step: 0.05, unit: 's' },
    { prop: 'count', name: 'Filings', react: 'count = ', html: 'const count = ', min: 500, max: 12000, step: 100 },
    { prop: 'spread', name: 'Spread', react: 'spread = ', html: 'const spread = ', min: 8, max: 240, step: 2, unit: 'px' },
  ],
  traced: '.wipe-page',
  parts: [
    {
      name: 'Filings',
      selector: '.wipe-filings',
      react: ['<canvas className="wipe-filings" aria-hidden="true" />', 'sliver.vx += ((middle + sliver.aside * wide - sliver.x) * pull', '.wipe-filings {'],
      html: ['<canvas class="wipe-filings" aria-hidden="true"></canvas>', 'sliver.vx += ((middle + sliver.aside * wide - sliver.x) * pull', '.wipe-filings {'],
    },
    {
      name: 'Pages',
      selector: '.wipe-page',
      react: ['className="wipe-page"', 'page.style.clipPath =', '.wipe-page {'],
      html: ['<div class="wipe-page"', 'page.style.clipPath =', '.wipe-page {'],
    },
  ],
  keys: [{ press: 'Space or Enter on your button', does: 'Changes the page' }],
  calm: 'With reduced motion on, the page changes at once, and the filings are simply on the other side.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listener.',
  mustNotBreak: [
    'The new page can be used as soon as the wipe starts. The old one is inert.',
    'Going back in the middle turns the seam round from where it is.',
    'Filings are kept. They rest at the edge between two changes.',
    'The canvas never takes a pointer event and is hidden from screen readers.',
    'Without WebGL 2 the pages still wipe, with a plain edge.',
  ],
  related: ['shared-element', 'dissolve-and-reform', 'opening-mask'],
};
