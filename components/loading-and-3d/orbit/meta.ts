import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'orbit',
  name: 'Orbit',
  exported: 'Orbit',
  group: 'Loading and 3D',
  sentence: 'Everything in this house turns around Milo. Give it a push, and the near ones get round much faster than the far ones.',
  how: 'There is one number, how far the whole thing has been turned. Each body divides it by its distance raised to the power of pull, as planets do. From the angle on its path come its place, its size and who covers whom. Push above the middle and you turn the far side, below it the near side, so your hand always goes the right way.',
  behaviours: ['push to turn', 'inner ones are faster', 'passes behind', 'tilts with your hand'],
  inputs: ['drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Orbit } from '@/components/orbit';

<div style={{ height: 520 }}>
  <Orbit
    label="Our products"
    centre={<Logo />}
    bodies={[
      { far: 0.5, start: 40, body: <Badge name="Maps" /> },
      { far: 0.9, start: 210, body: <Badge name="Routes" /> },
    ]}
  />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Says what turns around what, for screen readers. Required.' },
    { name: 'centre', type: 'ReactNode', does: 'What stands in the middle. Required.' },
    { name: 'bodies', type: '{ far: number; start: number; body: ReactNode }[]', does: 'What goes round: how far out from 0 to 1, at which angle it starts in degrees, and how it looks. Required.' },
    { name: 'tilt', type: 'number', standard: '64', does: 'How flat you look at it, in degrees. 0 is from above. In a tall box it looks from higher up by itself.' },
    { name: 'pull', type: 'number', standard: '1.6', does: 'How much faster the inner ones are.' },
    { name: 'friction', type: 'number', standard: '0.75', does: 'How soon it stops.' },
    { name: 'depth', type: 'number', standard: '0.34', does: 'How much larger things get in front.' },
  ],
  options: [
    { prop: 'tilt', name: 'Tilt', react: 'tilt = ', html: 'const tilt = ', min: 15, max: 85, step: 1, unit: '°' },
    { prop: 'pull', name: 'Pull', react: 'pull = ', html: 'const pull = ', min: 0.1, max: 4, step: 0.1 },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.05, max: 6, step: 0.05 },
    { prop: 'depth', name: 'Depth', react: 'depth = ', html: 'const depth = ', min: 0.02, max: 0.8, step: 0.02 },
  ],
  traced: '.orbit-body',
  parts: [
    {
      name: 'Bodies',
      selector: '.orbit-body',
      react: ['className="orbit-body"', 'const at = start + turn / far ** pull;'],
      html: ['class="orbit-body"', 'const at = start + turn / far ** pull;'],
    },
    {
      name: 'Centre',
      selector: '.orbit-centre',
      react: ['<div className="orbit-centre">{centre}</div>', 'element.style.zIndex =', '.orbit-centre {'],
      html: ['<div class="orbit-centre">', 'element.style.zIndex =', '.orbit-centre {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Turn it a little' },
    { press: 'Page up and Page down', does: 'Turn it four times as far' },
  ],
  calm: 'With reduced motion on, it stays where you let go.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'It stands still until somebody turns it.',
    'Names stay upright and readable, in front and behind.',
    'What is further away is really behind, and is covered.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'It fits itself to any shape of box.',
  ],
  related: ['sphere', 'helix', 'turntable'],
};
