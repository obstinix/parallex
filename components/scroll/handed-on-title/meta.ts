import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'handed-on-title',
  name: 'Section that hands its title on',
  exported: 'HandedOnTitle',
  group: 'Scroll',
  sentence: 'The title stays and the sections pass. At each border only the words that change are changed, and the rest move up.',
  how: 'Two titles in a row are compared word by word for the longest run they share, as a diff compares two files. Shared words become one piece of type that travels from its old place to its new one. The others roll out of their line or into it. All of it hangs on the scroll, so you can stop between two titles.',
  behaviours: ['driven by scroll', 'sticks', 'compares words', 'rolls'],
  inputs: ['scroll', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { HandedOnTitle } from '@/components/handed-on-title';

const steps = [
  { title: 'Cut the onions', body: <p>Small.</p> },
  { title: 'Fry the onions', body: <p>Slowly.</p> },
  { title: 'Fry the rice', body: <p>Until it smells of nuts.</p> },
];

<div style={{ containerType: 'size', height: '100vh', overflowY: 'auto' }}>
  <HandedOnTitle sections={steps} />
</div>`,
  props: [
    { name: 'sections', type: '{ title: string; body: ReactNode }[]', does: 'The sections in order. Make the list once, outside the component. Required.' },
    { name: 'from', type: 'number', standard: '0.78', does: 'How high the next section stands when the title starts to change, from 0 at the top to 1 at the bottom.' },
    { name: 'until', type: 'number', standard: '0.42', does: 'How high it stands when the change is done.' },
    { name: 'follow', type: 'number', standard: '12', does: 'How closely the words follow the scroll.' },
  ],
  options: [
    { prop: 'from', name: 'Starts at', react: 'from = ', html: 'const from = ', min: 0.5, max: 0.98, step: 0.01 },
    { prop: 'until', name: 'Done at', react: 'until = ', html: 'const until = ', min: 0.04, max: 0.48, step: 0.01 },
    { prop: 'follow', name: 'Follow', react: 'follow = ', html: 'const follow = ', min: 3, max: 40, step: 1 },
  ],
  traced: '.relay-slot',
  parts: [
    {
      name: 'Title',
      selector: '.relay-title',
      react: ['<div className="relay-title" aria-hidden="true" />', 'function shared(before: string[], after: string[]) {', '.relay-title {'],
      html: ['<div class="relay-title" aria-hidden="true"></div>', 'function shared(before, after) {', '.relay-title {'],
    },
    {
      name: 'Sections',
      selector: '.relay-section',
      react: ['<section key={title} className="relay-section">', 'function wanted() {'],
      html: ['<section class="relay-section">', 'function wanted() {'],
    },
  ],
  keys: [{ press: 'Arrow, Page and Space keys', does: 'Scroll as they always do, and the title keeps up' }],
  calm: 'With reduced motion on, the title changes in one step at the border, without travelling.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver, removes its listeners and gives the headings back.',
  mustNotBreak: [
    'Every section keeps a real heading. Screen readers get those and never the moving copy.',
    'Without the script the headings are simply there.',
    'Titles may have different lengths and break into different lines.',
    'Scrolling up runs every change backwards.',
    'It measures again when the window changes or a font arrives.',
  ],
  related: ['pinned-story', 'scramble', 'split-and-settle'],
};
