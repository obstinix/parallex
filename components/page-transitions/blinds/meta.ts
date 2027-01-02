import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'blinds',
  name: 'Blinds',
  exported: 'Blinds',
  group: 'Page transitions',
  sentence: 'The first page is printed on a blind. Its slats turn one after another, and the next page was behind them all along.',
  how: 'The page is not cut up. It keeps one clip path with a window for every slat, and each window narrows by the cosine of its angle, as a turning slat does. A dark layer over it follows the sine, which is the light going off the slat. Going back runs the same numbers the other way.',
  behaviours: ['turns slat by slat', 'from top to bottom', 'shades with the angle', 'can be called back'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Blinds } from '@/components/blinds';

const [at, setAt] = useState(0);

<div style={{ height: 480 }}>
  <Blinds at={at} pages={[<Closed onLook={() => setAt(1)} />, <Shop onLeave={() => setAt(0)} />]} />
</div>`,
  props: [
    { name: 'pages', type: 'ReactNode[]', does: 'All pages. The one with the lower number is always the one on the slats. Required.' },
    { name: 'at', type: 'number', does: 'Which page to show, counted from 0. Required.' },
    { name: 'onRest', type: '() => void', does: 'Runs when the slats stand still and the old page is gone.' },
    { name: 'slats', type: 'number', standard: '9', does: 'How many slats there are.' },
    { name: 'time', type: 'number', standard: '0.85', does: 'Seconds from shut to open.' },
    { name: 'stagger', type: 'number', standard: '0.6', does: 'How far the top slat is ahead of the bottom one.' },
    { name: 'shade', type: 'number', standard: '0.62', does: 'How dark a slat gets as it turns away, from 0 to 1.' },
  ],
  options: [
    { prop: 'slats', name: 'Slats', react: 'slats = ', html: 'const slats = ', min: 3, max: 30, step: 1 },
    { prop: 'time', name: 'Time', react: 'time = ', html: 'const time = ', min: 0.2, max: 3, step: 0.05, unit: 's' },
    { prop: 'stagger', name: 'Stagger', react: 'stagger = ', html: 'const stagger = ', min: 0.05, max: 3, step: 0.05 },
    { prop: 'shade', name: 'Shade', react: 'shade = ', html: 'const shade = ', min: 0.05, max: 0.95, step: 0.01 },
  ],
  traced: '.blind-slats',
  parts: [
    {
      name: 'Slats',
      selector: '.blind-page:first-of-type',
      react: ['<div className="blind-slats" aria-hidden="true" />', 'const half = ', '.blind-slats i {'],
      html: ['<div class="blind-slats" aria-hidden="true"></div>', 'const half = ', '.blind-slats i {'],
    },
    {
      name: 'Page',
      selector: '.blind-page',
      react: ['className="blind-page"', 'front.style.clipPath =', '.blind-page {'],
      html: ['class="blind-page"', 'front.style.clipPath =', '.blind-page {'],
    },
  ],
  keys: [{ press: 'Enter or Space', does: 'On a button in the page, changes it. Focus goes along to the new page' }],
  calm: 'With reduced motion on, the pages change at once.',
  cleanUp: 'On unmount it cancels its animation frame and removes the slats it made.',
  mustNotBreak: [
    'The page is never copied. Videos go on playing and forms keep what was typed.',
    'Called back halfway, every slat turns round where it stands.',
    'At rest there are no slats, no clip path and no seams.',
    'The page you are leaving is inert at once.',
    'Keyboard focus lands in the new page.',
  ],
  related: ['curtain', 'filings-wipe', 'pixel-rows'],
};
