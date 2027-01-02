import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'image-sequence',
  name: 'Image sequence',
  exported: 'ImageSequence',
  group: 'Scroll',
  sentence: 'Sixty pictures of one orange, a slice further down each time. Scroll, and you go through it.',
  how: 'The frames do not load from first to last. The ends come first, then every sixteenth, then the ones between, and so on. So the whole orange is there after six pictures and only gets finer. If the exact frame is missing, the nearest one is shown. Nothing loads until the section is one screen away.',
  behaviours: ['driven by scroll', 'loads coarse to fine', 'both ways', 'sharp on any screen'],
  inputs: ['scroll', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { ImageSequence } from '@/components/image-sequence';

const frames = Array.from({ length: 120 }, (_, i) => \`/orange/\${i}.webp\`);

<div style={{ containerType: 'size', height: '100vh', overflowY: 'auto' }}>
  <ImageSequence label="An orange, cut in slices" frames={frames} />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Describes the picture for screen readers. Required.' },
    { name: 'frames', type: 'string[]', does: 'Addresses of the pictures, in order. Make the list once, outside the component. Required.' },
    { name: 'onFrame', type: '(index: number) => void', does: 'Runs when another frame is due, so that text can keep up.' },
    { name: 'children', type: 'ReactNode', does: 'Anything that should lie over the picture.' },
    { name: 'length', type: 'number', standard: '2.6', does: 'How far you scroll from the first to the last, in heights of the view.' },
    { name: 'follow', type: 'number', standard: '13', does: 'How closely the picture follows the scroll.' },
    { name: 'many', type: 'number', standard: '4', does: 'How many pictures load at the same time.' },
  ],
  options: [
    { prop: 'follow', name: 'Follow', react: 'follow = ', html: 'const follow = ', min: 3, max: 40, step: 1 },
    { prop: 'many', name: 'At the same time', react: 'many = ', html: 'const many = ', min: 3, max: 12, step: 1 },
  ],
  traced: '.film-frame',
  parts: [
    {
      name: 'Picture',
      selector: '.film-frame',
      react: ['<canvas className="film-frame"', 'brush.drawImage(', '.film-frame {'],
      html: ['<canvas class="film-frame"', 'brush.drawImage(', '.film-frame {'],
    },
    {
      name: 'Number',
      selector: '.fruit-said',
      react: ['if (index !== said) told((said = index));'],
      html: ['if (index !== said) told((said = index));', '<p class="fruit-said">'],
    },
  ],
  keys: [{ press: 'Arrow, Page and Space keys', does: 'Scroll as they always do, and the pictures follow' }],
  calm: 'With reduced motion on, the frame belongs exactly to your scroll position and nothing glides.',
  cleanUp: 'On unmount it stops loading, cancels its animation frame, disconnects both observers and removes its listeners.',
  mustNotBreak: [
    'Scrolling is never taken over.',
    'A missing or broken picture leaves no hole. The nearest one is shown.',
    'Loading starts late enough not to slow down the top of the page.',
    'The canvas is drawn at the resolution of the screen, up to twice.',
    'It is the same frame on the way up as on the way down.',
  ],
  related: ['pinned-story', 'turntable', 'thumbnail-scrubber'],
};
