import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'coverflow',
  name: 'Coverflow',
  exported: 'Coverflow',
  group: 'Gallery',
  sentence: 'Records on a shelf, one of them facing you. Flick through them, then turn the one in front round to read its back.',
  how: 'One number says which record is in front, and it can lie between two of them. From its distance to that number each sleeve gets its place, its angle and its depth, so all of them move together and stay in step at any speed. A flick is carried on to the record it would reach, and a spring takes it there.',
  behaviours: ['flick through', 'turns over', 'snaps', '3D'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Coverflow } from '@/components/coverflow';

<Coverflow
  label="Records"
  covers={records.map((record) => ({
    name: record.title,
    front: <img src={record.cover} alt="" />,
    back: <TrackList tracks={record.tracks} />,
  }))}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the shelf for screen readers. Required.' },
    { name: 'covers', type: '{ name: string; front: ReactNode; back: ReactNode }[]', does: 'The covers, each with a name of its own. Only the side that faces you is read out. Required.' },
    { name: 'start', type: 'number', standard: '2', does: 'Which one is in front at first, counted from 0.' },
    { name: 'angle', type: 'number', standard: '62', does: 'How far the others are turned away, in degrees.' },
    { name: 'apart', type: 'number', standard: '0.3', does: 'Distance between two at the side, in widths of a cover.' },
    { name: 'beside', type: 'number', standard: '0.72', does: 'Distance from the middle to the first one beside it, in widths.' },
    { name: 'stiffness', type: 'number', standard: '120', does: 'How hard they are pulled into place.' },
    { name: 'damping', type: 'number', standard: '19', does: 'How soon they settle.' },
  ],
  options: [
    { prop: 'angle', name: 'Angle', react: 'angle = ', html: 'const angle = ', min: 3, max: 88, step: 1, unit: '°' },
    { prop: 'apart', name: 'Apart', react: 'apart = ', html: 'const apart = ', min: 0.05, max: 1.1, step: 0.01 },
    { prop: 'beside', name: 'Beside', react: 'beside = ', html: 'const beside = ', min: 0.2, max: 1.5, step: 0.01 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 10, max: 500, step: 5 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 50, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.rack-cover:nth-of-type(4)',
  parts: [
    {
      name: 'Covers',
      selector: '.rack-cover',
      react: ['className="rack-cover"', 'const ease = Math.sign(near) * Math.sin((Math.abs(near) * Math.PI) / 2);', '.rack-cover {'],
      html: ['class="rack-cover"', 'const ease = Math.sign(near) * Math.sin((Math.abs(near) * Math.PI) / 2);', '.rack-cover {'],
    },
    {
      name: 'Shelf',
      selector: '.rack',
      react: ['className="rack" role="listbox"', 'go(Math.round(place + speed * 0.14));', '.rack {'],
      html: ['class="rack" role="listbox"', 'go(Math.round(place + speed * 0.14));', '.rack {'],
    },
  ],
  keys: [
    { press: 'Arrow left and right', does: 'Go to the one before or after' },
    { press: 'Home and End', does: 'Go to the first or the last' },
    { press: 'Space or Enter', does: 'Turns the one in front over, and back' },
  ],
  calm: 'With reduced motion on, covers change places and sides at once. While you drag, they follow your hand.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The one in front always faces you squarely, so its text is readable.',
    'A press on one at the side brings it to the front. Dragging is not needed.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'At either end it resists and comes back.',
    'Put no links on the covers. It is a list to choose from.',
  ],
  related: ['snap-carousel', 'sphere', 'helix'],
};
