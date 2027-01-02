import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'snap-to-target',
  name: 'Snap to target',
  exported: 'SnapToTarget',
  group: 'Cursor',
  sentence: 'A cursor that lets go of its shape and takes the shape of whatever it is about to press. The same ring shows keyboard focus.',
  how: 'The ring has six springs: two for its place, three for its width, height and corner, one for its size. Away from a target they aim at the pointer. Near one they aim at its box, and the target leans a little toward the pointer. Since keyboard focus aims the same springs, Tab sends the ring from button to button.',
  behaviours: ['follows the pointer', 'snaps to buttons', 'morphs its shape', 'shows focus', 'magnetic'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SnapToTarget } from '@/components/snap-to-target';

<SnapToTarget>
  <button>Kitchen</button>
  <button>Workshop</button>
  <a href="/gate">Open the gate</a>
</SnapToTarget>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'The area the cursor lives in. Buttons, links and anything with data-snap catch it. Required.' },
    { name: 'size', type: 'number', standard: '22', does: 'Width of the ring away from any target, in pixels.' },
    { name: 'catching', type: 'number', standard: '10', does: 'How near a target the pointer has to be to be caught, in pixels.' },
    { name: 'lean', type: 'number', standard: '0.12', does: 'How much ring and target lean toward the pointer. 0 keeps them still.' },
    { name: 'stiffness', type: 'number', standard: '420', does: 'How hard the ring is pulled to its new shape.' },
    { name: 'damping', type: 'number', standard: '31', does: 'How soon it stops wobbling.' },
  ],
  options: [
    { prop: 'size', name: 'Size', react: 'size = ', html: 'const size = ', min: 6, max: 60, step: 1, unit: 'px' },
    { prop: 'catching', name: 'Catching', react: 'catching = ', html: 'const catching = ', min: 0, max: 60, step: 1, unit: 'px' },
    { prop: 'lean', name: 'Lean', react: 'lean = ', html: 'const lean = ', min: 0, max: 0.6, step: 0.01 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 60, max: 900, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 6, max: 70, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.snapping-cursor',
  parts: [
    {
      name: 'Ring',
      selector: '.snapping-cursor',
      react: ['<span className="snapping-cursor" aria-hidden="true" />', 'now[side] += speed[side] * seconds;', 'transform: `translate(${now.x - now.width / 2}px', '.snapping-cursor {'],
      html: ['<span class="snapping-cursor" aria-hidden="true"></span>', 'now[side] += speed[side] * seconds;', 'transform: `translate(${now.x - now.width / 2}px', '.snapping-cursor {'],
    },
    {
      name: 'Targets',
      selector: '.snapping button',
      react: ["querySelectorAll<HTMLElement>('button, a[href], [data-snap]')", 'if (!calm.matches) target.style.translate ='],
      html: ["querySelectorAll('button, a[href], [data-snap]')", 'if (!calm.matches) target.style.translate ='],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Sends the ring to the next target' },
    { press: 'Space or Enter', does: 'Presses it' },
  ],
  calm: 'With reduced motion on, the ring takes each new place and shape at once, and targets do not lean.',
  cleanUp: 'On unmount it cancels its animation frame and removes every listener with one abort signal.',
  mustNotBreak: [
    'The system cursor is hidden only for a fine pointer, and never on touch screens.',
    'The ring replaces the focus outline, so it has to reach every control that Tab can reach.',
    'The ring never takes a pointer event.',
    'The targets stay ordinary buttons and links and work without the ring.',
    'The animation frame stops when the ring is at rest.',
  ],
  related: ['heat-edge', 'weight-by-distance', 'parting-text'],
};
