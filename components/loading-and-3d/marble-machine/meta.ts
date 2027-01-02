import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'marble-machine',
  name: 'Marble machine',
  exported: 'MarbleMachine',
  group: 'Loading and 3D',
  sentence: 'Put your own controls in it, and glass marbles roll over them. Each control hears where it was touched and how hard.',
  how: 'The machine knows nothing about your controls. It measures each child, its box, its turn and its corners, and treats it as a solid thing of that shape. A lift brings the marbles to the top, and from there only weight and the slope you gave your controls take them down. Where a marble touches, the control gets an event with how far along it is, so a marble can be the thumb of a slider. Whatever misses lands on the floor, and the floor leads to the lift.',
  behaviours: ['rolls over your controls', 'tells them where', 'drag a part to another place', 'always finds the way back', 'sleeps out of sight'],
  inputs: ['time', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { MarbleMachine } from '@/components/marble-machine';

<div style={{ height: 560 }}>
  <MarbleMachine label="Machine" onTouch={({ part, along, landed }) => landed && console.log(part.id, along)}>
    <button id="save" style={{ left: 300, top: 120, rotate: '-6deg' }}>Save</button>
    <div id="bar" style={{ left: 60, top: 240, width: 260, height: 40, rotate: '5deg', borderRadius: 20 }} />
  </MarbleMachine>
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the group for screen readers. Required.' },
    { name: 'children', type: 'ReactNode', does: 'Your controls. Place each with left and top, and give it a slope with rotate. Anything with data-through is passed by. Required.' },
    { name: 'onTouch', type: '({ part, along, power, landed }) => void', does: 'The element, how far along it from 0 to 1, how hard from 0 to 1, and whether the marble has only just arrived. Each element also gets a "marble" event.' },
    { name: 'running', type: 'boolean', standard: 'true', does: 'Lets marbles out. Turned off, all of them drop to the floor and go home.' },
    { name: 'movable', type: 'boolean', standard: 'true', does: 'Lets people drag the controls. Sliders, and anything with data-stays, keep their place.' },
    { name: 'marbles', type: 'number', standard: '9', does: 'How many there are. None is ever added or lost.' },
    { name: 'radius', type: 'number', standard: '12', does: 'How big they are, in pixels from the middle.' },
    { name: 'gravity', type: 'number', standard: '15', does: 'How heavy they fall.' },
    { name: 'bounce', type: 'number', standard: '30', does: 'How much they spring back, in percent.' },
    { name: 'gap', type: 'number', standard: '1300', does: 'Time between two marbles, in milliseconds.' },
    { name: 'lift', type: 'number', standard: '260', does: 'How fast the lift goes, in pixels a second.' },
  ],
  options: [
    { prop: 'marbles', name: 'Marbles', react: 'marbles = ', html: 'const marbles = ', min: 3, max: 24, step: 1 },
    { prop: 'radius', name: 'Radius', react: 'radius = ', html: 'const radius = ', min: 6, max: 20, step: 1, unit: 'px' },
    { prop: 'gravity', name: 'Gravity', react: 'gravity = ', html: 'const gravity = ', min: 3, max: 40, step: 1 },
    { prop: 'bounce', name: 'Bounce', react: 'bounce = ', html: 'const bounce = ', min: 0, max: 85, step: 5, unit: '%' },
    { prop: 'gap', name: 'Gap', react: 'gap = ', html: 'const gap = ', min: 250, max: 5000, step: 50, unit: 'ms' },
    { prop: 'lift', name: 'Lift', react: 'lift = ', html: 'const lift = ', min: 60, max: 900, step: 20, unit: 'px/s' },
  ],
  traced: '.clock',
  parts: [
    {
      name: 'Marbles',
      selector: '.marbles-over',
      react: ['<canvas className="marbles-over" aria-hidden="true" />', 'marble.turn += (marble.vx / R) * s;', '.marbles > .marbles-over {'],
      html: ['<canvas class="marbles-over" aria-hidden="true"></canvas>', 'marble.turn += (marble.vx / R) * s;', '.marbles > .marbles-over {'],
    },
    {
      name: 'Your controls',
      selector: '.marbles > :not(canvas)',
      react: ['{children}', 'const landed = time - (marble.felt.get(part.element) ?? -Infinity) > 0.25;', ':where(.marbles > :not(canvas)) {'],
      html: ['data-part="meter"', 'const landed = time - (marble.felt.get(part.element) ?? -Infinity) > 0.25;', ':where(.marbles > :not(canvas)) {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'From control to control, as without marbles' },
    { press: 'Alt and an arrow key', does: 'Moves the control that has the focus' },
  ],
  calm: 'With reduced motion on, the marbles lie where they are and your controls work as usual.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observers and removes its listeners.',
  mustNotBreak: [
    'The parent needs a height. The machine fills it.',
    'Your controls stay yours. They can be pressed, focused and read as if there were no marbles.',
    'Letting go after a drag is not a click.',
    'Nothing can jam it. A marble that is stuck gets a push, then a way through, and one on the floor passes everything on its way to the lift.',
    'Out of sight it asks for no frames, and neither when it is turned off and all marbles are home.',
  ],
  related: ['filings-loader', 'sortable-list', 'polarity-switch'],
};
