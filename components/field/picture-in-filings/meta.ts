import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'picture-in-filings',
  name: 'Picture in filings',
  exported: 'PictureInFilings',
  group: 'Field',
  sentence: 'A pear drawn with iron. Your pointer is the lamp, and the filings thicken wherever it leaves a shadow.',
  how: 'The filings never leave their places. Each one asks the picture how dark it is at its own spot, and grows or shrinks to match. It also lies across the slope from light to dark, which is how an engraver follows a form. A picture is a small function from a spot and a light to a darkness, so moving the lamp draws it anew.',
  behaviours: ['follows the pointer', 'light moves', 'engraving', 'changes the picture'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { type Light, PictureInFilings } from '@/components/picture-in-filings';

const ball = (x: number, y: number, light: Light) => {
  const z = Math.sqrt(1 - x * x - y * y);
  return z > 0 ? 1 - Math.max(0, x * light.x + y * light.y + z * light.z) : 0;
};

<div style={{ height: 480 }}>
  <PictureInFilings pictures={[{ name: 'The ball', tone: ball }]} />
</div>`,
  props: [
    { name: 'pictures', type: '{ name: string; tone: Tone }[]', does: 'Tone gets x and y from -1 to 1, and the light, and returns a darkness from 0 to 1. Define them outside your component. Required.' },
    { name: 'spacing', type: 'number', standard: '6.5', does: 'Distance between two filings, in pixels.' },
    { name: 'needle', type: 'number', standard: '5.2', does: 'Half the length of a filing in the deepest shadow, in pixels.' },
    { name: 'contrast', type: 'number', standard: '1.15', does: 'How much darker the dark is.' },
    { name: 'stiffness', type: 'number', standard: '46', does: 'How quickly a filing takes its new size.' },
    { name: 'damping', type: 'number', standard: '9', does: 'How soon it settles.' },
    { name: 'start', type: 'number', standard: '-140', does: 'Where the light comes from at first, in degrees.' },
  ],
  options: [
    { prop: 'spacing', name: 'Spacing', react: 'spacing = ', html: 'const spacing = ', min: 5, max: 16, step: 0.5, unit: 'px' },
    { prop: 'needle', name: 'Needle', react: 'needle = ', html: 'const needle = ', min: 2.5, max: 14, step: 0.1, unit: 'px' },
    { prop: 'contrast', name: 'Contrast', react: 'contrast = ', html: 'const contrast = ', min: 0.3, max: 2.5, step: 0.05 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 5, max: 300, step: 1 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 40, step: 0.5 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.picture-plate',
  parts: [
    {
      name: 'Plate',
      selector: '.picture-plate',
      react: ['className="picture-plate"', 'const steep = Math.hypot(gx, gy);', '.picture-plate {'],
      html: ['class="picture-plate"', 'const steep = Math.hypot(gx, gy);', '.picture-plate {'],
    },
    {
      name: 'Next picture',
      selector: '.picture-next',
      react: ['className="picture-next"', 'wipe = 0;', '.picture-next {'],
      html: ['class="picture-next"', 'wipe = 0;', '.picture-next {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Move the light round by 12 degrees' },
    { press: 'Space or Enter on the button', does: 'Changes the picture' },
  ],
  calm: 'With reduced motion on, the light and the picture change at once, without a wave.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The picture has a name, and the light has a value that is read out.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'When the light rests, no frame runs.',
    'It fills its parent, and the picture keeps its proportions in any shape.',
    'With light ink on a dark page the filings draw the light and not the shadow, so a picture is never a negative.',
  ],
  related: ['words-in-filings', 'dissolve-and-reform', 'turntable'],
};
