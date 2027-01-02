import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'file-drop',
  name: 'File drop',
  exported: 'FileDrop',
  group: 'Forms and numbers',
  sentence: 'A shoebox for your files. The lid peeks when you come near, opens when you bring something, and shuts behind it.',
  how: 'The lid is a spring with three goals: shut, ajar and open. Files become sheets of paper where you let go of them, fly up a little and fall into the box, drawn to its middle. The list does not wait for them, and the lid does. Nothing is uploaded. You get the files and decide.',
  behaviours: ['lid opens', 'papers fall in', 'several at once', 'take them out again'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { FileDrop } from '@/components/file-drop';

<FileDrop label="Bring your photos" accept="image/*" onFiles={(files) => setPhotos(files)}>
  <Box />
</FileDrop>`,
  props: [
    { name: 'label', type: 'string', does: 'Says what belongs here. Required.' },
    { name: 'onFiles', type: '(files: File[]) => void', does: 'Runs whenever the files in the box change. Required.' },
    { name: 'hint', type: 'string', does: 'The words for choosing instead of dragging.' },
    { name: 'accept', type: 'string', does: "What fits, as in a file input: 'image/*,.pdf'." },
    { name: 'children', type: 'ReactNode', does: 'The box. In it, --open goes from 0 to 1 and --lift is how high the lid stands.' },
    { name: 'onOpen', type: '(share: number) => void', does: 'Runs on every frame the lid moves.' },
    { name: 'lift', type: 'number', standard: '150', does: 'How high the lid opens, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '170', does: 'How quickly it opens.' },
    { name: 'damping', type: 'number', standard: '15', does: 'How soon it stops rattling.' },
    { name: 'gravity', type: 'number', standard: '2600', does: 'How fast papers fall.' },
  ],
  options: [
    { prop: 'lift', name: 'Lift', react: 'lift = ', html: 'const lift = ', min: 30, max: 320, step: 5, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 60, step: 1 },
    { prop: 'gravity', name: 'Gravity', react: 'gravity = ', html: 'const gravity = ', min: 300, max: 9000, step: 100 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.shoebox-lid',
  parts: [
    {
      name: 'Lid',
      selector: '.shoebox-lid',
      react: ["zone.style.setProperty('--lift',", 'lid.goal = depth || papers.length ? 1 : near ? 0.3 : 0;'],
      html: ["zone.style.setProperty('--lift',", 'lid.goal = depth || papers.length ? 1 : near ? 0.3 : 0;', '.shoebox-lid {'],
    },
    {
      name: 'Box',
      selector: '.drop-zone',
      react: ['<label className="drop-label">', "zone.addEventListener('drop',", '.drop-label {'],
      html: ['<label class="drop-label">', "zone.addEventListener('drop',", '.drop-label {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Goes to the box, and the lid peeks' },
    { press: 'Enter or Space', does: 'Lets you choose files' },
  ],
  calm: 'With reduced motion on, the lid is open or shut at once and nothing flies.',
  cleanUp: 'On unmount it cancels its animation frame, removes its listeners and the papers still in the air.',
  mustNotBreak: [
    'It is a real file input with a real label. Dragging is never needed.',
    'What does not fit is left out, dragged or chosen.',
    'The same file can be chosen again after it was taken out.',
    'Text or links dragged over it do not open the lid.',
    'Names and sizes are in a list that is read out.',
  ],
  related: ['dissolve-and-reform', 'carrying-cursor', 'swipe-to-act'],
};
