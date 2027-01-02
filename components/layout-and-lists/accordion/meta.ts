import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'accordion',
  name: 'Accordion',
  exported: 'Accordion',
  group: 'Layout and lists',
  sentence: 'An accordion that is one. Open a question and the bellows draw air, open another and the first is squeezed shut.',
  how: 'Each section has one height, and that is a spring. The bellows always have the same number of folds, so as the height grows they spread and get shallower, as leather does. Opening one and closing another happen at the same time, and because both springs are alike, the whole instrument hardly changes its length.',
  behaviours: ['opens and closes', 'folds spread', 'one at a time', 'keeps its speed'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Accordion } from '@/components/accordion';

<Accordion
  sections={[
    { title: 'How loud is it?', body: <p>You can hear it from the road.</p> },
    { title: 'Can it be played quietly?', body: <p>Leave it in the case.</p> },
  ]}
/>`,
  props: [
    { name: 'sections', type: '{ title: string; body: ReactNode }[]', does: 'The questions and what is under them. Required.' },
    { name: 'open', type: 'number', standard: '0', does: 'Which one is open at first, counted from 0. -1 for none.' },
    { name: 'pleats', type: 'number', standard: '7', does: 'Folds in each section.' },
    { name: 'squeeze', type: 'number', standard: '26', does: 'Height of a closed section, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '320', does: 'How hard the bellows are pulled.' },
    { name: 'damping', type: 'number', standard: '25', does: 'How soon they stop breathing.' },
  ],
  options: [
    { prop: 'pleats', name: 'Folds', react: 'pleats = ', html: 'const pleats = ', min: 3, max: 16, step: 1 },
    { prop: 'squeeze', name: 'Squeezed', react: 'squeeze = ', html: 'const squeeze = ', min: 8, max: 70, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.bellows-part:nth-of-type(3) button',
  parts: [
    {
      name: 'Bellows',
      selector: '.bellows-room',
      react: ['<svg className="bellows-skin" aria-hidden="true">', 'const deep = 21 - spread * 13;', '.bellows-skin path:first-child {'],
      html: ['<svg class="bellows-skin" aria-hidden="true">', 'const deep = 21 - spread * 13;', '.bellows-skin path:first-child {'],
    },
    {
      name: 'Question',
      selector: '.bellows h3',
      react: ['aria-expanded={index === at}', '.bellows h3 button {'],
      html: ['aria-expanded="${!index}"', '.bellows h3 button {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Goes from question to question, and into an open answer if it holds a link' },
    { press: 'Enter or Space', does: 'Opens or closes it' },
  ],
  calm: 'With reduced motion on, sections are open or shut at once.',
  cleanUp: 'On unmount it cancels its animation frame and disconnects its ResizeObserver.',
  mustNotBreak: [
    'Every title is a real heading with a real button in it.',
    'A closed section is inert. You cannot tab into what you cannot see.',
    'Press another one halfway, and both turn from where they are.',
    'An answer may change its length while it is open.',
    'All of them may be closed.',
  ],
  related: ['expanding-card', 'tree-that-unfolds', 'fold'],
};
