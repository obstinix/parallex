import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'lens',
  name: 'Lens',
  exported: 'Lens',
  group: 'Field',
  sentence: 'A plain sheet of filings, until you move the lens. Under it they stand up and draw what is hidden there.',
  how: 'The hidden picture is drawn once into memory and never shown. The glass carries its own filings, packed like seeds in a sunflower. Each looks up its spot in that picture, moved a little towards the middle so that it appears larger. Where there is ink it grows and lies along the edge of the line. Everywhere else it lies flat. Growing is what makes it warm.',
  behaviours: ['reveals a picture', 'magnifies', 'drag', 'has mass'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Lens } from '@/components/lens';

const word = (pen: CanvasRenderingContext2D, width: number, height: number) => {
  pen.font = '700 120px system-ui';
  pen.fillText('Skerrow', width * 0.2, height * 0.6);
};

<div style={{ height: 480 }}>
  <Lens label="Lens" hidden={word} />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the lens for screen readers. Required.' },
    { name: 'hidden', type: '(pen: CanvasRenderingContext2D, width: number, height: number) => void', does: 'Draws the hidden picture. Only what is opaque counts. Define it outside your component. Required.' },
    { name: 'onLook', type: '(x: number, y: number) => void', does: 'Runs while the lens moves, with its middle from 0 to 1 on both axes.' },
    { name: 'radius', type: 'number', standard: '108', does: 'Radius of the lens, in pixels.' },
    { name: 'zoom', type: 'number', standard: '1.5', does: 'How much larger the picture is in the middle of it.' },
    { name: 'spacing', type: 'number', standard: '7', does: 'Distance between two filings, in pixels.' },
    { name: 'needle', type: 'number', standard: '4.4', does: 'Half the length of a filing, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '210', does: 'How hard the lens is pulled to your hand.' },
    { name: 'damping', type: 'number', standard: '24', does: 'How soon it stops.' },
  ],
  options: [
    { prop: 'radius', name: 'Radius', react: 'radius = ', html: 'const radius = ', min: 40, max: 240, step: 2, unit: 'px' },
    { prop: 'zoom', name: 'Zoom', react: 'zoom = ', html: 'const zoom = ', min: 1.05, max: 3, step: 0.05 },
    { prop: 'spacing', name: 'Spacing', react: 'spacing = ', html: 'const spacing = ', min: 5, max: 16, step: 0.5, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 800, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.lens-rim',
  parts: [
    {
      name: 'Glass',
      selector: '.lens-rim',
      react: ['className="lens-rim"', 'const less = radius / (zoom + (1 - zoom) * share ** 4);', '.lens-rim {'],
      html: ['class="lens-rim"', 'const less = radius / (zoom + (1 - zoom) * share ** 4);', '.lens-rim {'],
    },
    {
      name: 'Sheet',
      selector: '.lens canvas',
      react: ['<canvas aria-hidden="true" />', 'hidden(pen, width, height);', '.lens canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'hidden(pen, width, height);', '.lens canvas {'],
    },
  ],
  keys: [{ press: 'Arrow keys', does: 'Move the lens by 40 pixels' }],
  calm: 'With reduced motion on, the lens is where you put it at once, and the filings under it have already turned.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'Hidden does not mean secret. Say in words what is there if people need it.',
    'A tap beside the lens brings it there. Dragging is not the only way.',
    'You hold the lens where you took it. It does not jump to the pointer.',
    'On a touch screen only the lens takes the drag, so the rest of the sheet still scrolls the page.',
    'When nothing turns, no frame runs.',
  ],
  related: ['zoom-into-detail', 'filings', 'words-in-filings'],
};
