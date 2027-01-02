import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'draggable-ticker',
  name: 'Draggable ticker',
  exported: 'DraggableTicker',
  group: 'Carousel and ticker',
  sentence: 'A ticker you can take hold of. Throw it back, and it slows, turns and finds its own pace again.',
  how: 'The belt has a pace it would like to keep, and friction that brings any other speed back to it. A throw only changes the speed, so running on, slowing and turning round are the same few lines. The contents are repeated just often enough to cover the window.',
  behaviours: ['runs by itself', 'drag and throw', 'slows under the pointer', 'marquee', 'leans with speed'],
  inputs: ['time', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { DraggableTicker } from '@/components/draggable-ticker';

<DraggableTicker label="High water this morning">
  <span>Harlow Point 04:12</span>
  <span>Skerrow 04:40</span>
</DraggableTicker>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the ticker for screen readers. Required.' },
    { name: 'children', type: 'ReactNode', does: 'What runs past. It is repeated to fill the width. Required.' },
    { name: 'pace', type: 'number', standard: '90', does: 'Speed it returns to, in pixels a second. Less than 0 runs the other way.' },
    { name: 'hovering', type: 'number', standard: '0.25', does: 'Share of its pace it keeps under the pointer.' },
    { name: 'friction', type: 'number', standard: '2.2', does: 'How soon it finds its pace again after a throw.' },
    { name: 'lean', type: 'number', standard: '7', does: 'How far it leans at full speed, in degrees.' },
  ],
  options: [
    { prop: 'pace', name: 'Pace', react: 'pace = ', html: 'const pace = ', min: 0, max: 600, step: 5, unit: 'px/s' },
    { prop: 'hovering', name: 'Under the pointer', react: 'hovering = ', html: 'const hovering = ', min: 0, max: 1, step: 0.05 },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.2, max: 10, step: 0.1 },
    { prop: 'lean', name: 'Lean', react: 'lean = ', html: 'const lean = ', min: 0, max: 30, step: 1 },
  ],
  traced: '.ticker-belt',
  parts: [
    {
      name: 'Belt',
      selector: '.ticker-window',
      react: ['<div className="ticker-belt">', 'belt.style.transform =', 'speed += (wanted() - speed) * (1 - Math.exp(-read().friction * seconds));', '.ticker-belt {'],
      html: ['<div class="ticker-belt">', 'belt.style.transform =', 'speed += (wanted() - speed) * (1 - Math.exp(-read().friction * seconds));', '.ticker-belt {'],
    },
    {
      name: 'Hold button',
      selector: '.ticker-hold',
      react: ['className="ticker-hold"', 'hold(next: boolean) {', '.ticker-hold {'],
      html: ['<button type="button" class="ticker-hold"', 'hold(next) {', '.ticker-hold {'],
    },
  ],
  keys: [
    { press: 'Left and right arrows', does: 'Push the belt on or back' },
    { press: 'Tab, then Space', does: 'Holds it and lets it run' },
  ],
  calm: 'With reduced motion on, it stands still until you drag it, and stops when you let go.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects both observers and removes every listener with one abort signal.',
  mustNotBreak: [
    'There is always a button that holds it, because anything that moves for more than five seconds needs one.',
    'Only the first copy of the contents is read by screen readers.',
    'The belt follows the pointer one to one while it is held.',
    'It does nothing while it is off screen.',
    'The seam between copies never shows, whatever the speed or direction.',
  ],
  related: ['coupled-carousel', 'endless-grid', 'snap-carousel'],
};
