import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'curtain',
  name: 'Curtain',
  exported: 'Curtain',
  group: 'Page transitions',
  sentence: 'Two halves of heavy cloth meet in the middle, and when they part, the scene has changed.',
  how: 'Only the leading edge of each half is pulled. Every pleat hangs on its two neighbours, so the cloth unfolds from the front and bunches up at the side. The hem follows each pleat on a spring of its own and arrives last. The page is exchanged only when the hem has closed as well.',
  behaviours: ['covers and reveals', 'pleats follow each other', 'hem swings', 'can be called back'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Curtain } from '@/components/curtain';

const [at, setAt] = useState(0);

<div style={{ height: 480 }}>
  <Curtain at={at} pages={[<ActOne onEnd={() => setAt(1)} />, <ActTwo onEnd={() => setAt(0)} />]} />
</div>`,
  props: [
    { name: 'pages', type: 'ReactNode[]', does: 'All pages. Only the one you see, and the next during a change, are in the document. Required.' },
    { name: 'at', type: 'number', does: 'Which page to show, counted from 0. Change it and the curtain falls. Required.' },
    { name: 'onRest', type: '() => void', does: 'Runs when the curtain is open again and the old page is gone.' },
    { name: 'time', type: 'number', standard: '0.8', does: 'Seconds it takes to close.' },
    { name: 'pleats', type: 'number', standard: '9', does: 'Pleats in each half.' },
    { name: 'gather', type: 'number', standard: '0.05', does: 'How much of the width stays covered at each side when it is open.' },
    { name: 'hem', type: 'number', standard: '70', does: 'How closely the hem follows. Lower swings longer.' },
  ],
  options: [
    { prop: 'time', name: 'Time', react: 'time = ', html: 'const time = ', min: 0.25, max: 2.5, step: 0.05, unit: 's' },
    { prop: 'pleats', name: 'Pleats', react: 'pleats = ', html: 'const pleats = ', min: 3, max: 18, step: 1 },
    { prop: 'gather', name: 'Gathered', react: 'gather = ', html: 'const gather = ', min: 0.01, max: 0.2, step: 0.01 },
    { prop: 'hem', name: 'Hem', react: 'hem = ', html: 'const hem = ', min: 15, max: 400, step: 5 },
  ],
  traced: '.curtain-cloth',
  parts: [
    {
      name: 'Cloth',
      selector: '.curtain-cloth',
      react: ['<svg className="curtain-cloth" aria-hidden="true">', 'function step(seconds: number) {', '.curtain-cloth path {'],
      html: ['<svg class="curtain-cloth" aria-hidden="true">', 'function step(seconds) {', '.curtain-cloth path {'],
    },
    {
      name: 'Page',
      selector: '.curtain-page',
      react: ['className="curtain-page"', 'function light() {', '.curtain-page {'],
      html: ['class="curtain-page"', 'function light() {', '.curtain-page {'],
    },
  ],
  keys: [{ press: 'Enter or Space', does: 'On a button in the page, changes it. Focus goes along to the new page' }],
  calm: 'With reduced motion on, the pages change at once and the curtain stays open.',
  cleanUp: 'On unmount it cancels its animation frame and disconnects its ResizeObserver.',
  mustNotBreak: [
    'You never see both pages, or a gap between the halves, at the moment of the change.',
    'Changed your mind? The curtain turns round where it is.',
    'The hidden page is inert and then leaves the document.',
    'Keyboard focus lands in the new page, not at the top of the document.',
    'The cloth never catches a click.',
  ],
  related: ['filings-wipe', 'blinds', 'iris'],
};
