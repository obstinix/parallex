import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'skeleton-to-content',
  name: 'Skeleton that becomes content',
  exported: 'SkeletonToContent',
  group: 'Loading and 3D',
  sentence: 'A skeleton made of bones. When the animal arrives, each bone moves to its line and turns into the words.',
  how: 'You give it typical content in the same markup as the real one. It measures every line of text in there and lays a bone on each. When the real content comes, its lines are measured too, and the bones glide to them, get longer or shorter, and run out from left to right as the words come in.',
  behaviours: ['measures real lines', 'bones move', 'height follows', 'goes back again'],
  inputs: ['time', 'pointer'],
  dependencies: [],
  demo: {},
  usage: `import { SkeletonToContent } from '@/components/skeleton-to-content';

<SkeletonToContent ready={Boolean(pet)} typical={<PetCard {...somebody} />}>
  {pet && <PetCard {...pet} />}
</SkeletonToContent>`,
  props: [
    { name: 'ready', type: 'boolean', does: 'Whether the real content is there. Required.' },
    { name: 'typical', type: 'ReactNode', does: 'The same markup with text of usual length. Mark pictures with data-bone. It is never shown or read out. Required.' },
    { name: 'children', type: 'ReactNode', does: 'The real content. Required.' },
    { name: 'stagger', type: 'number', standard: '0.06', does: 'Seconds between one bone and the next.' },
    { name: 'knob', type: 'number', standard: '0.62', does: 'How thick the ends of a bone are.' },
    { name: 'stiffness', type: 'number', standard: '150', does: 'How quickly bones move to their line.' },
    { name: 'damping', type: 'number', standard: '20', does: 'How soon they lie still.' },
  ],
  options: [
    { prop: 'stagger', name: 'One by one', react: 'stagger = ', html: 'const stagger = ', min: 0.01, max: 0.5, step: 0.01, unit: 's' },
    { prop: 'knob', name: 'Knobs', react: 'knob = ', html: 'const knob = ', min: 0.3, max: 1.1, step: 0.01 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.bones-drawn',
  parts: [
    {
      name: 'Bones',
      selector: '.bones',
      react: ['<svg className="bones-drawn" aria-hidden="true">', 'function measure(): Box[] {', '.bones-drawn path {'],
      html: ['<svg class="bones-drawn" aria-hidden="true">', 'function measure() {', '.bones-drawn path {'],
    },
  ],
  keys: [{ press: 'None', does: 'Nothing to press in it. What is loading cannot be reached with Tab' }],
  calm: 'With reduced motion on, bones are replaced by the words at once.',
  cleanUp: 'On unmount it cancels its animation frame and disconnects its ResizeObserver.',
  mustNotBreak: [
    'Screen readers hear that it is busy, and never the typical text.',
    'Bones lie still while you wait. Nothing shimmers.',
    'The page below glides to the new height and does not jump.',
    'More or fewer lines than expected are no problem. Bones appear or go.',
    'If it loads again halfway, the bones come back from where they are.',
  ],
  related: ['honest-progress', 'dissolve-and-reform', 'expanding-card'],
};
