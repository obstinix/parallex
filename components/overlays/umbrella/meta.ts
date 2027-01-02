import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'umbrella',
  name: 'Umbrella',
  exported: 'Umbrella',
  group: 'Overlays',
  sentence: 'A menu that opens like an umbrella. Each cloth panel is a choice. Spin it fast and it throws off the rain.',
  how: 'One spring decides how far the ribs stand out, and the cloth follows them. Closed, the same eight panels lie folded and wound around the shaft. Each panel has a spring of its own, so the one you point at fills with air and the others stay as they are. A hand on the cloth turns the whole thing around its shaft, and it keeps turning when you let go. Above a certain speed the drops cannot hold on.',
  behaviours: ['opens with a snap', 'a panel swells when you point at it', 'spins and keeps spinning', 'throws off drops', 'folds up again'],
  inputs: ['pointer', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Umbrella } from '@/components/umbrella';

<Umbrella label="File" items={['New', 'Open', 'Save', 'Share', 'Print', 'Find', 'Undo', 'Close']} onPick={(item) => console.log(item)} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the menu. Required.' },
    { name: 'items', type: 'string[]', does: 'Up to eight short words, one for each panel. Required.' },
    { name: 'onPick', type: '(item: string, index: number) => void', does: 'Runs when a panel is chosen. Then it folds up.' },
    { name: 'onOpen', type: '(open: boolean) => void', does: 'Runs when it opens and when it folds up.' },
    { name: 'start', type: 'boolean', standard: 'false', does: 'Open to begin with. It then stays open when you press beside it.' },
    { name: 'sound', type: 'boolean', standard: 'false', does: 'Cloth and the snap of the ribs. Browsers allow it only after the first press on the page.' },
    { name: 'width', type: 'number', standard: '410', does: 'The widest it gets, in pixels. It shrinks with its parent.' },
    { name: 'snap', type: 'number', standard: '150', does: 'How fast it opens.' },
    { name: 'bend', type: 'number', standard: '17', does: 'How stiff the ribs are. Less, and they wobble for longer.' },
    { name: 'swell', type: 'number', standard: '15', does: 'How far a panel fills with air when you point at it.' },
    { name: 'drops', type: 'number', standard: '34', does: 'How wet it is.' },
    { name: 'ref', type: '{ open(on?), hit(x, power), shake(power), point(event), shine(lamp, lift?) }', does: 'Opens it, lets something fall on the cloth, shakes it, points at a panel, and moves the light.' },
  ],
  options: [
    { prop: 'snap', name: 'Snap', react: 'snap = ', html: 'const snap = ', min: 30, max: 500, step: 10 },
    { prop: 'bend', name: 'Stiff ribs', react: 'bend = ', html: 'const bend = ', min: 4, max: 60, step: 1 },
    { prop: 'swell', name: 'Swell', react: 'swell = ', html: 'const swell = ', min: 3, max: 30, step: 1, unit: 'px' },
    { prop: 'drops', name: 'Drops', react: 'drops = ', html: 'const drops = ', min: 5, max: 120, step: 1 },
  ],
  traced: '.brolly-handle',
  parts: [
    {
      name: 'Handle',
      selector: '.brolly-handle',
      react: ['className="brolly-handle"', 'handle.style.translate =', '.brolly-handle,'],
      html: ['class="brolly-handle"', 'handle.style.translate =', '.brolly-handle,'],
    },
    {
      name: 'Cloth',
      selector: '.brolly canvas',
      react: ['<canvas aria-hidden="true" />', 'renew(panel, grid(', '.brolly canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'renew(panel, grid(', '.brolly canvas {'],
    },
  ],
  keys: [
    { press: 'Enter or Space', does: 'Opens it, or takes the choice' },
    { press: 'Arrow keys', does: 'Go around the panels' },
    { press: 'Home and End', does: 'First and last panel' },
    { press: 'Escape', does: 'Folds it up and returns to the handle' },
  ],
  calm: 'With reduced motion on, it is open or closed at once. Nothing wobbles and no drops fly.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer, removes its listeners and gives its shapes back to the graphics card.',
  mustNotBreak: [
    'The handle is a real menu button that says whether the menu is open.',
    'Every panel is a menu item with its own name.',
    'A spin is not a choice.',
    'Focus goes back to the handle when it closes.',
    'At rest it asks for no frames.',
  ],
  related: ['safe-triangle-menu', 'following-popover', 'split-action'],
};
