import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'fold',
  name: 'Fold',
  exported: 'Fold',
  group: 'Page transitions',
  sentence: 'The page is a road map. It folds up along its creases, and behind it is where you really are.',
  how: 'For the length of the movement the page is copied once per panel, and each panel shows its own strip of it. The panels hang on one another like hinges: each is fixed to the edge of the one before and only knows its own angle. So the last crease can start while the first still lies flat.',
  behaviours: ['folds like a map', 'from the far edge', 'real perspective', 'can be called back'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Fold } from '@/components/fold';

const [at, setAt] = useState(0);

<div style={{ height: 480 }}>
  <Fold at={at} pages={[<Map onFold={() => setAt(1)} />, <Field onLookAgain={() => setAt(0)} />]} />
</div>`,
  props: [
    { name: 'pages', type: 'ReactNode[]', does: 'All pages. The one with the lower number is the one that folds. Required.' },
    { name: 'at', type: 'number', does: 'Which page to show, counted from 0. Required.' },
    { name: 'onRest', type: '() => void', does: 'Runs when it is folded or flat and the old page is gone.' },
    { name: 'panels', type: 'number', standard: '6', does: 'How many panels it has. An even number folds away completely.' },
    { name: 'time', type: 'number', standard: '1.15', does: 'Seconds from flat to folded.' },
    { name: 'stagger', type: 'number', standard: '0.55', does: 'How far the last crease is ahead of the first.' },
    { name: 'depth', type: 'number', standard: '1500', does: 'Distance of your eye from the page, in pixels. Less is more dramatic.' },
  ],
  options: [
    { prop: 'panels', name: 'Panels', react: 'panels = ', html: 'const panels = ', min: 4, max: 16, step: 1 },
    { prop: 'time', name: 'Time', react: 'time = ', html: 'const time = ', min: 0.3, max: 4, step: 0.05, unit: 's' },
    { prop: 'stagger', name: 'Stagger', react: 'stagger = ', html: 'const stagger = ', min: 0.05, max: 3, step: 0.05 },
    { prop: 'depth', name: 'Eye', react: 'depth = ', html: 'const depth = ', min: 400, max: 5000, step: 50, unit: 'px' },
  ],
  traced: '.fold-sheet',
  parts: [
    {
      name: 'Map',
      selector: '.lost-map',
      react: ['<div className="fold-sheet" aria-hidden="true" inert />', 'function cut() {', '.fold-panel {'],
      html: ['<div class="fold-sheet" aria-hidden="true" inert></div>', 'function cut() {', '.fold-panel {'],
    },
    {
      name: 'Page',
      selector: '.fold-page',
      react: ['className="fold-page"', 'function settle() {', '.fold-page {'],
      html: ['class="fold-page"', 'function settle() {', '.fold-page {'],
    },
  ],
  keys: [{ press: 'Enter or Space', does: 'On a button in the page, changes it. Focus goes along to the new page' }],
  calm: 'With reduced motion on, the pages change at once.',
  cleanUp: 'On unmount it cancels its animation frame and removes the panels.',
  mustNotBreak: [
    'Copies exist only while it moves. They are hidden from screen readers and carry no ids.',
    'Flat is really flat. No hairline shows where a crease was.',
    'Called back halfway, it unfolds from where it is.',
    'The page you are leaving is inert at once.',
    'Keyboard focus lands in the new page.',
  ],
  related: ['blinds', 'push-with-depth', 'stacking-sheets'],
};
