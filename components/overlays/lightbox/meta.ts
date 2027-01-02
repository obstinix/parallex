import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'lightbox',
  name: 'Lightbox',
  exported: 'Lightbox',
  group: 'Overlays',
  sentence: 'Slides on a light table. Take one and hold it up, and the room goes dark. Push it down to put it back.',
  how: 'The large picture is laid out first, then moved and shrunk until it covers the small one exactly, and from there a spring lets it go. The same number dims the room. On the way back it flies to whichever slide you ended on, and if you let it go halfway down the screen it starts from there.',
  behaviours: ['flies out and back', 'swipe sideways', 'push away to close', 'dims the room'],
  inputs: ['pointer', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Lightbox } from '@/components/lightbox';

<Lightbox
  label="Holiday"
  pictures={photos.map((photo) => ({ name: photo.title, picture: <img src={photo.src} alt={photo.title} /> }))}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the collection for screen readers. Required.' },
    { name: 'pictures', type: '{ name: string; picture: ReactNode }[]', does: 'The pictures. Small and large ones have the same shape. Required.' },
    { name: 'dark', type: 'number', standard: '0.9', does: 'How dark the room gets, from 0 to 1.' },
    { name: 'apart', type: 'number', standard: '0.16', does: 'Gap between two large pictures, as a share of the window.' },
    { name: 'stiffness', type: 'number', standard: '190', does: 'How quickly pictures fly.' },
    { name: 'damping', type: 'number', standard: '23', does: 'How soon they hang still.' },
  ],
  options: [
    { prop: 'dark', name: 'Dark', react: 'dark = ', html: 'const dark = ', min: 0.1, max: 0.98, step: 0.01 },
    { prop: 'apart', name: 'Apart', react: 'apart = ', html: 'const apart = ', min: 0.01, max: 1.5, step: 0.01 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.box-picture[aria-hidden="false"]',
  parts: [
    {
      name: 'Slides',
      selector: '.box-table',
      react: ['<ul className="box-table" aria-label={label}>', "thumb.style.visibility = Number(thumb.dataset.at) === at ? 'hidden' : '';", '.box-table {'],
      html: ['<ul class="box-table"', "thumb.style.visibility = Number(thumb.dataset.at) === at ? 'hidden' : '';", '.box-table {'],
    },
  ],
  keys: [
    { press: 'Enter or Space', does: 'Holds a slide to the light' },
    { press: 'Arrow left and right', does: 'Go to the next one or back' },
    { press: 'Home and End', does: 'Go to the first or the last' },
    { press: 'Escape', does: 'Puts it back' },
  ],
  calm: 'With reduced motion on, pictures appear and change without flying.',
  cleanUp: 'On unmount it cancels its animation frame, closes the dialog and removes its listeners.',
  mustNotBreak: [
    'It is a real modal dialog. Nothing behind it can be reached until it is closed.',
    'Focus goes back to the slide you ended on.',
    'The name and the number are announced when the picture changes.',
    'A press beside the picture closes it, a press on it does not.',
    'Large pictures are only in the document while it is open.',
  ],
  related: ['shared-element', 'expanding-card', 'dialog-from-trigger'],
};
