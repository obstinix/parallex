import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'travelling-tooltip',
  name: 'Tooltip that moves between targets',
  exported: 'TravellingTooltip',
  group: 'Overlays',
  sentence: 'One tooltip for the whole row. It waits before it appears, but then it comes along to wherever you go next.',
  how: 'There is a single tip, and springs pull its place, its width, its height and its arrow. So it can be on its way to one button while you already point at another. The new words come in from the side it is going to, the old ones leave on the other, and it leans into the movement like a tram.',
  behaviours: ['waits once', 'travels', 'fits its words', 'keeps pointing'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { TravellingTooltip } from '@/components/travelling-tooltip';

<TravellingTooltip>
  <button aria-label="Light" aria-description="The light" data-tip="The light"><LightIcon /></button>
  <button aria-label="Foghorn" aria-description="Wake Piet first" data-tip="Wake Piet first"><HornIcon /></button>
</TravellingTooltip>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'Anything. What carries data-tip gets a tooltip with those words. Required.' },
    { name: 'wait', type: 'number', standard: '380', does: 'How long you have to stay on the first one, in milliseconds.' },
    { name: 'linger', type: 'number', standard: '240', does: 'How long it stays after you have left, in milliseconds.' },
    { name: 'stiffness', type: 'number', standard: '360', does: 'How quickly it travels.' },
    { name: 'damping', type: 'number', standard: '27', does: 'How soon it arrives.' },
    { name: 'lean', type: 'number', standard: '0.006', does: 'How much it leans into the movement.' },
  ],
  options: [
    { prop: 'wait', name: 'Wait', react: 'wait = ', html: 'const wait = ', min: 10, max: 1500, step: 10, unit: 'ms' },
    { prop: 'linger', name: 'Linger', react: 'linger = ', html: 'const linger = ', min: 10, max: 1500, step: 10, unit: 'ms' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 1200, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 80, step: 1 },
    { prop: 'lean', name: 'Lean', react: 'lean = ', html: 'const lean = ', min: 0.001, max: 0.08, step: 0.001 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.tips-tip',
  parts: [
    {
      name: 'Tip',
      selector: '.tips-tip',
      react: ['<div className="tips-tip" aria-hidden="true">', 'function place() {', '.tips-tip {'],
      html: ['<div class="tips-tip" aria-hidden="true">', 'function place() {', '.tips-tip {'],
    },
    {
      name: 'Row',
      selector: '.lantern-row',
      react: ["from = (event: Event) => (event.target as HTMLElement).closest<HTMLElement>('[data-tip]')"],
      html: ["from = (event) => event.target.closest('[data-tip]')", 'data-tip="${tip}"'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Shows the tip of the button you reach' },
    { press: 'Escape', does: 'Hides it' },
  ],
  calm: 'With reduced motion on, the tip is at the new place at once and does not lean.',
  cleanUp: 'On unmount it cancels its animation frame and its timer and removes its listeners, those on the page too.',
  mustNotBreak: [
    'Icons need a name of their own. The tip only adds to it.',
    'It never covers the button it belongs to, and never leaves the window.',
    'With no room above, it goes below and the arrow turns round.',
    'It does not catch the pointer.',
    'A finger does not open it, so nothing may only be said here.',
  ],
  related: ['safe-triangle-menu', 'label-cursor', 'travelling-tabs'],
};
