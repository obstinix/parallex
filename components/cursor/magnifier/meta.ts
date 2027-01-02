import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'magnifier',
  name: 'Magnifier',
  exported: 'Magnifier',
  group: 'Cursor',
  sentence: 'A reading glass over real text. What you see in it is the page itself, enlarged and sharp, not a picture of it.',
  how: 'The content is there twice. The second copy lies inside the round glass, scaled up, and is shifted against the glass so that the spot under its middle stays under its middle. Because it is text and not pixels, it is as sharp at six times as at one.',
  behaviours: ['follows the pointer', 'magnifies', 'sharp at any size', 'drag on touch'],
  inputs: ['pointer', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Magnifier } from '@/components/magnifier';

<Magnifier label="Magnifying glass">
  <SmallPrint />
</Magnifier>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the glass for screen readers. Required.' },
    { name: 'children', type: 'ReactNode', does: 'What lies under it. It is rendered twice, so keep ids and fields out of it. Required.' },
    { name: 'radius', type: 'number', standard: '92', does: 'Radius of the glass, in pixels.' },
    { name: 'zoom', type: 'number', standard: '3.4', does: 'How much larger things are in it.' },
    { name: 'stiffness', type: 'number', standard: '420', does: 'How hard it is pulled to the pointer.' },
    { name: 'damping', type: 'number', standard: '34', does: 'How soon it stops.' },
  ],
  options: [
    { prop: 'radius', name: 'Radius', react: 'radius = ', html: 'const radius = ', min: 40, max: 200, step: 2, unit: 'px' },
    { prop: 'zoom', name: 'Zoom', react: 'zoom = ', html: 'const zoom = ', min: 1.2, max: 8, step: 0.1 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 1400, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 90, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.magnified-glass',
  parts: [
    {
      name: 'Glass',
      selector: '.magnified-glass',
      react: ['className="magnified-glass"', 'glass.style.transform =', '.magnified-glass {'],
      html: ['class="magnified-glass"', 'glass.style.transform =', '.magnified-glass {'],
    },
    {
      name: 'Second copy',
      selector: '.magnified-view',
      react: ['<div className="magnified-copy">{children}</div>', 'copy.style.transform =', '.magnified-copy {'],
      html: ['<div class="magnified-copy"></div>', 'copy.style.transform =', '.magnified-copy {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Move the glass' },
    { press: 'Plus and minus', does: 'Bring it closer or further away' },
  ],
  calm: 'With reduced motion on, the glass stays exactly with the pointer.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The copy is hidden from screen readers and cannot be focused.',
    'On a touch screen you drag the glass, and the rest still scrolls the page.',
    'The spot under the middle of the glass is the spot you see in its middle.',
    'The text below stays ordinary text and can be enlarged by the browser as well.',
  ],
  related: ['zoom-into-detail', 'lens', 'inverting-cursor'],
};
