import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'dissolve-and-reform',
  name: 'Dissolve and reform',
  exported: 'DissolveAndReform',
  group: 'Field',
  sentence: 'Anything you put inside breaks up into filings and lands in a heap. Undo, and the heap becomes the same thing again.',
  how: 'When it has to go, the real markup is traced: each letter, edge and filled box is drawn once off screen and turned into grains. One line sweeps across. Ahead of it you see the markup, behind it the grains fall. Undo runs the same line back, and the markup is uncovered only after its grains have arrived.',
  behaviours: ['breaks apart on delete', 'undo', 'reforms', 'falls into a heap'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { DissolveAndReform } from '@/components/dissolve-and-reform';

const [gone, setGone] = useState(false);

<DissolveAndReform gone={gone}>
  <article className="note">Saturday’s delivery: 24 sacks of rye.</article>
</DissolveAndReform>
<button onClick={() => setGone(!gone)}>{gone ? 'Bring it back' : 'Throw it away'}</button>`,
  props: [
    { name: 'gone', type: 'boolean', does: 'True breaks the contents up, false puts them back. Required.' },
    { name: 'children', type: 'ReactNode', does: 'One element, of any markup. Required.' },
    { name: 'count', type: 'number', standard: '5200', does: 'How many grains it breaks into.' },
    { name: 'sweep', type: 'number', standard: '0.7', does: 'Seconds the line takes to cross.' },
    { name: 'wind', type: 'number', standard: '520', does: 'How hard the grains are blown to the side.' },
    { name: 'gravity', type: 'number', standard: '1500', does: 'How hard they fall.' },
    { name: 'stiffness', type: 'number', standard: '130', does: 'How hard each grain is pulled back to its place on undo.' },
    { name: 'onRest', type: '() => void', does: 'Runs when everything has landed or is back. Remove the element here if it should really go.' },
  ],
  options: [
    { prop: 'count', name: 'Grains', react: 'count = ', html: 'const count = ', min: 800, max: 12000, step: 200 },
    { prop: 'sweep', name: 'Sweep', react: 'sweep = ', html: 'const sweep = ', min: 0.1, max: 2.5, step: 0.1, unit: 's' },
    { prop: 'wind', name: 'Wind', react: 'wind = ', html: 'const wind = ', min: -1500, max: 1500, step: 20 },
    { prop: 'gravity', name: 'Gravity', react: 'gravity = ', html: 'const gravity = ', min: 300, max: 4000, step: 50 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 400, step: 10 },
  ],
  traced: '.dissolve-body',
  parts: [
    {
      name: 'Contents',
      selector: '.dissolve-body',
      react: ['<div className="dissolve-body" inert={gone}>{children}</div>', 'body.style.clipPath ='],
      html: ['<div class="dissolve-body">', 'body.style.clipPath =', 'root.querySelector(\'.dissolve-body\').inert = gone;'],
    },
    {
      name: 'Grains',
      selector: '.dissolve canvas',
      react: ['<canvas aria-hidden="true" />', 'grain.vx += ((wind * (0.35 + grain.own)', 'grain.vy += (gravity * (0.55 + grain.own * 0.7)', '.dissolve canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'grain.vx += ((wind * (0.35 + grain.own)', 'grain.vy += (gravity * (0.55 + grain.own * 0.7)', '.dissolve canvas {'],
    },
  ],
  keys: [{ press: 'Space or Enter on your button', does: 'Breaks it up or brings it back' }],
  calm: 'With reduced motion on, the contents are replaced by the finished heap at once, and undo swaps them back.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listener.',
  mustNotBreak: [
    'The contents stay in the page and only become inert, so undo brings back the same elements with their state.',
    'Undo works in the middle of the fall, and throwing away works in the middle of the return.',
    'The grains come from the real markup, so any contents work without a picture.',
    'The canvas stays inside the window and never takes a pointer event.',
    'Without WebGL 2 the contents simply go and come back.',
  ],
  related: ['words-in-filings', 'filings-wipe', 'filings'],
};
