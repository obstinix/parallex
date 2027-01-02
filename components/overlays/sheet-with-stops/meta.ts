import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'sheet-with-stops',
  name: 'Sheet with stops',
  exported: 'SheetWithStops',
  group: 'Overlays',
  sentence: 'A sheet you can leave low, half open or open. Flick it, and it stops where the flick would have carried it.',
  how: 'When you let go, the sheet works out where its speed would take it and goes to the stop nearest to that point. Only when it is fully open does the list inside scroll. At the top of the list, a pull down moves the sheet again. The room it covers is given to the page as --cover, so that a map can move out of the way.',
  behaviours: ['three stops', 'can be thrown', 'scrolls when open', 'leaves the page usable'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SheetWithStops } from '@/components/sheet-with-stops';

<div style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
  <Map />
  <SheetWithStops label="Next ferries" head={<h2>Next ferries</h2>}>
    <Sailings />
  </SheetWithStops>
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the sheet for screen readers. Required.' },
    { name: 'head', type: 'ReactNode', does: 'What you still see at the lowest stop. Required.' },
    { name: 'children', type: 'ReactNode', does: 'The rest, which scrolls when the sheet is open. Required.' },
    { name: 'stops', type: 'number[]', standard: '[0.26, 0.56, 0.94]', does: 'How much of the parent the sheet covers at each stop, from low to high.' },
    { name: 'names', type: 'string[]', standard: "['Low', 'Half open', 'Open']", does: 'What screen readers say at each stop.' },
    { name: 'start', type: 'number', standard: '0', does: 'The stop it starts at, counted from 0.' },
    { name: 'onStop', type: '(stop: number) => void', does: 'Runs when it is on its way to another stop.' },
    { name: 'radius', type: 'number', standard: '26', does: 'Radius of the two upper corners.' },
    { name: 'stiffness', type: 'number', standard: '340', does: 'How hard it is pulled to a stop.' },
    { name: 'damping', type: 'number', standard: '34', does: 'How soon it settles.' },
    { name: 'throws', type: 'number', standard: '0.16', does: 'How far ahead it looks when you let go, in seconds. Larger makes it easier to throw.' },
  ],
  options: [
    { prop: 'radius', name: 'Radius', react: 'radius = ', html: '--radius: ', min: 3, max: 60, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 900, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 70, step: 1 },
    { prop: 'throws', name: 'Throw', react: 'throws = ', html: 'const throws = ', min: 0.02, max: 0.6, step: 0.02, unit: 's' },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.stops',
  parts: [
    {
      name: 'Sheet',
      selector: '.stops',
      react: ['className="stops"', 'const landing = up + speed * throws;', '.stops {'],
      html: ['<section class="stops"', 'const landing = up + speed * throws;', '.stops {'],
    },
    {
      name: 'Handle',
      selector: '.stops-handle',
      react: ['className="stops-handle"', 'const onward = at === top ? 0 : at + 1;', '.stops-handle {'],
      html: ['<div class="stops-handle"', 'const onward = at === top ? 0 : at + 1;', '.stops-handle {'],
    },
    {
      name: 'List',
      selector: '.stops-body',
      react: ['<div className="stops-body">{children}</div>', 'if (reading && (body.scrollTop > 0 || far < 0)) return void (held = null);', '.stops-body {'],
      html: ['<div class="stops-body">', 'if (reading && (body.scrollTop > 0 || far < 0)) return void (held = null);', '.stops-body {'],
    },
  ],
  keys: [
    { press: 'Arrow up and down on the handle', does: 'Go to the next stop or the one before' },
    { press: 'Home and End on the handle', does: 'Go to the lowest or the highest stop' },
    { press: 'Space or Enter on the handle', does: 'Goes one stop up, and back to the lowest from the top' },
  ],
  calm: 'With reduced motion on, the sheet is at its stop at once. While you drag, it still follows your hand.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The page behind the sheet stays usable at every stop. This is not a modal.',
    'A tap on the handle does what a drag does.',
    'A drag that starts on a button moves the sheet and does not press the button.',
    'When the focus goes into the list while the sheet is low, the sheet comes up.',
    'The parent is the room it moves in, and has position: relative and overflow: hidden.',
  ],
  related: ['dialog-from-trigger', 'expanding-card', 'snap-carousel'],
};
