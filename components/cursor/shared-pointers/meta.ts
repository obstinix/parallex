import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'shared-pointers',
  name: 'Shared pointers',
  exported: 'SharedPointers',
  group: 'Cursor',
  sentence: 'Other people on the same page. Their positions come in four times a second, and you see hands that move.',
  how: 'Each pointer is shown a little in the past, by about one message. So there is always a next position to go to, and the way there is a curve through the positions before and after it. The delay adjusts itself to how often messages really come. Press the button to see what the line delivers without any of this.',
  behaviours: ['several people', 'smooths a slow line', 'names follow', 'rests when they rest'],
  inputs: ['pointer', 'keyboard', 'time'],
  dependencies: [],
  demo: {},
  usage: `import { type Peer, SharedPointers } from '@/components/shared-pointers';

const [peers, setPeers] = useState<Peer[]>([]);
useEffect(() => socket.on('pointers', setPeers), []);

<SharedPointers peers={peers}>
  <ParkPlan />
</SharedPointers>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'What everybody is looking at. Required.' },
    { name: 'peers', type: '{ id: string; name: string; colour: string; x: number; y: number }[]', does: 'Who is there, with their place from 0 to 1 on both axes. Pass a new list for every message. Required.' },
    { name: 'raw', type: 'boolean', standard: 'false', does: 'Shows positions as they arrive, without smoothing.' },
    { name: 'behind', type: 'number', standard: '1.15', does: 'How far in the past they are shown, counted in messages. Below 1 they stop and go.' },
    { name: 'lag', type: 'number', standard: '90', does: 'How loosely the name hangs on its pointer.' },
  ],
  options: [
    { prop: 'behind', name: 'Behind', react: 'behind = ', html: 'const behind = ', min: 0.1, max: 4, step: 0.05 },
    { prop: 'lag', name: 'Lag', react: 'lag = ', html: 'const lag = ', min: 15, max: 400, step: 5 },
  ],
  traced: '.together-peer svg',
  parts: [
    {
      name: 'Pointers',
      selector: '.together-peer svg',
      react: ['className="together-peer"', 'const at = raw || calm.matches ? newest : spot(peer.samples, now - peer.every * behind);', '.together-peer {'],
      html: ['class="together-peer"', 'const at = raw || calm.matches ? newest : spot(peer.samples, now - peer.every * behind);', '.together-peer {'],
    },
    {
      name: 'Names',
      selector: '.together-peer span',
      react: ['<span>{peer.name}</span>', "element.style.setProperty('--tag',", '.together-peer span {'],
      html: ['<span>${name}</span>', "element.style.setProperty('--tag',", '.together-peer span {'],
    },
  ],
  keys: [{ press: 'Space or Enter on the buttons', does: 'Start the walk, or show the raw line' }],
  calm: 'With reduced motion on, pointers are at their latest place at once and nothing glides. Here the walk is skipped and only its end is shown.',
  cleanUp: 'On unmount it cancels its animation frame and disconnects its ResizeObserver.',
  mustNotBreak: [
    'It never takes a pointer event. Your own work goes on below.',
    'Everybody has a name next to the colour.',
    'After a pause a pointer starts from where it stood and does not race to catch up.',
    'Places are shares of the box, so people with other screens point at the same thing.',
    'When nobody moves, no frame runs.',
  ],
  related: ['label-cursor', 'carrying-cursor', 'trail-with-mass'],
};
