import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'card-with-real-light',
  name: 'Card with real light',
  exported: 'CardWithRealLight',
  group: 'Loading and 3D',
  sentence: 'An embossed card, and your pointer is the lamp. Go low over the letters, and they throw shadows.',
  how: 'You draw what is raised and what is gold in black and white. From the raised parts it works out which way every pixel faces, and then walks a few steps towards the lamp to see whether something stands in between. Paper scatters the light, gold throws it back in one direction. Nothing about it is a gradient.',
  behaviours: ['lamp follows you', 'letters throw shadows', 'gold flashes', 'card leans'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { CardWithRealLight, type Layer } from '@/components/card-with-real-light';

function invitation(brush: CanvasRenderingContext2D, layer: Layer, width: number, height: number) {
  brush.font = brush.font.replace('20px', \`\${height * 0.2}px\`);
  brush.fillText('You are invited', width * 0.1, height * 0.55);
}

<div style={{ height: 480 }}>
  <CardWithRealLight label="Lamp. Arrow keys move it" draw={invitation}>
    You are invited
  </CardWithRealLight>
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the lamp for screen readers. Required.' },
    { name: 'draw', type: "(brush, layer: 'relief' | 'foil', width, height) => void", does: 'Draws the card in white on black, once what is raised and once what is gold. Keep the function outside the component. Required.' },
    { name: 'children', type: 'ReactNode', does: 'The same words as real text, for screen readers and for browsers without WebGL. Required.' },
    { name: 'ratio', type: 'number', standard: '1.6', does: 'Width of the card divided by its height.' },
    { name: 'relief', type: 'number', standard: '2.6', does: 'How deep it is embossed.' },
    { name: 'height', type: 'number', standard: '0.32', does: 'How high the lamp hangs, in heights of the card. Low makes long shadows.' },
    { name: 'tilt', type: 'number', standard: '9', does: 'How far the card leans, in degrees.' },
    { name: 'gloss', type: 'number', standard: '34', does: 'How polished the gold is.' },
  ],
  options: [
    { prop: 'relief', name: 'Relief', react: 'relief = ', html: 'const relief = ', min: 0.2, max: 9, step: 0.1 },
    { prop: 'height', name: 'Lamp', react: 'height = ', html: 'const height = ', min: 0.04, max: 1.6, step: 0.02 },
    { prop: 'tilt', name: 'Tilt', react: 'tilt = ', html: 'const tilt = ', min: 0.5, max: 30, step: 0.5, unit: '°' },
    { prop: 'gloss', name: 'Polish', react: 'gloss = ', html: 'const gloss = ', min: 3, max: 200, step: 1 },
  ],
  traced: '.lit-lamp',
  parts: [
    {
      name: 'Card',
      selector: '.lit-card',
      react: ['<div className="lit-card">', 'float shadow = 0.0;', '.lit-card {'],
      html: ['<div class="lit-card">', 'float shadow = 0.0;', '.lit-card {'],
    },
    {
      name: 'Lamp',
      selector: '.lit-lamp',
      react: ['className="lit-lamp"', 'function put(x: number, y: number) {', '.lit-lamp {'],
      html: ['class="lit-lamp"', 'function put(x, y) {', '.lit-lamp {'],
    },
  ],
  keys: [{ press: 'Arrow keys', does: 'Move the lamp, with Shift three times as far' }],
  calm: 'With reduced motion on, the lamp is where your pointer is, without gliding.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The words are real text underneath, and appear if there is no WebGL.',
    'It is drawn again, sharp, when the size changes.',
    'On a touch screen the lamp goes where you press, and the page still scrolls.',
    'The lamp can be moved without a pointer.',
    'No frame is drawn while the lamp hangs still.',
  ],
  related: ['picture-in-filings', 'turntable', 'coverflow'],
};
