import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'progress-along-a-path',
  name: 'Progress along a path',
  exported: 'ProgressAlongAPath',
  group: 'Scroll',
  sentence: 'A fuse runs down the page, and your scrolling burns it. Going back up puts it together again.',
  how: 'A path that winds is longer in some places than in others, so simply matching its length to the scroll would lose the spark above or below the screen. This one looks up how far along the line has to be for the spark to sit at your eye level. On a level stretch it therefore runs. The path is a function of the size of the page and is drawn again when that changes.',
  behaviours: ['driven by scroll', 'stays at eye level', 'marks what you passed', 'fits any size'],
  inputs: ['scroll', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { ProgressAlongAPath } from '@/components/progress-along-a-path';

<ProgressAlongAPath
  route={(width, height) => \`M\${width / 2} 0 C0 \${height / 3} \${width} \${height / 1.5} \${width / 2} \${height}\`}
  head={<circle r="12" />}
>
  <section data-stop>First</section>
  <section data-stop>Second</section>
</ProgressAlongAPath>`,
  props: [
    { name: 'route', type: '(width: number, height: number) => string', does: 'Draws the path for a page of this size, as SVG path data. Required.' },
    { name: 'children', type: 'ReactNode', does: 'The page. Anything with data-stop gets data-passed once the head is below its middle. Required.' },
    { name: 'head', type: 'ReactNode', does: 'What travels at the front, as SVG, drawn around 0,0.' },
    { name: 'onMove', type: '(share: number) => void', does: 'Runs on every frame that moves, from 0 to 1.' },
    { name: 'lead', type: 'number', standard: '0.58', does: 'Where on the screen the head stays, from top to bottom.' },
    { name: 'follow', type: 'number', standard: '8', does: 'How quickly it catches up.' },
  ],
  options: [
    { prop: 'lead', name: 'Eye level', react: 'lead = ', html: 'const lead = ', min: 0.15, max: 0.9, step: 0.01 },
    { prop: 'follow', name: 'Follow', react: 'follow = ', html: 'const follow = ', min: 3, max: 40, step: 1 },
  ],
  traced: '.trail-head',
  parts: [
    {
      name: 'Spark',
      selector: '.spark',
      react: ['<g className="trail-head">{head}</g>', "head.setAttribute('transform',"],
      html: ['<g class="trail-head">', "head.setAttribute('transform',"],
    },
    {
      name: 'Fuse',
      selector: '.trail-ahead',
      react: ['<path className="trail-ahead" />', 'ahead.style.strokeDasharray =', '.trail-ahead,'],
      html: ['<path class="trail-ahead"/>', 'ahead.style.strokeDasharray =', '.trail-ahead,'],
    },
    {
      name: 'Ash',
      selector: '.trail-behind',
      react: ['<path className="trail-behind" />', 'behind.style.strokeDasharray = dashes(shown);', '.trail-behind {'],
      html: ['<path class="trail-behind"/>', 'behind.style.strokeDasharray = dashes(shown);', '.trail-behind {'],
    },
  ],
  keys: [{ press: 'Arrow, Page and Space keys', does: 'Scroll as they always do, and the spark follows' }],
  calm: 'With reduced motion on, the spark is at its place at once and does not run to catch up.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The head is always on the screen, however the path winds.',
    'At the top the path is untouched, and at the bottom it is finished. Neither end is out of reach.',
    'Scrolling up undoes exactly what scrolling down did.',
    'The line is decoration. Everything it says is also in the text.',
    'It stands still when you do.',
  ],
  related: ['words-on-a-path', 'pinned-story', 'image-sequence'],
};
