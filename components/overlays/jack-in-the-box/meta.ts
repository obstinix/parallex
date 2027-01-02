import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'jack-in-the-box',
  name: 'Jack in the box',
  exported: 'JackInTheBox',
  group: 'Overlays',
  sentence: 'A notification on a spring. Wind the crank until the lid goes, then push the hand back down and shut it in.',
  how: 'Winding stores up a spring, and every turn is harder than the one before. Stop, and the crank runs back. Past the last turn the latch lets go and the hand comes up too fast, goes too far and swings until the spring has had enough. To put it away you hold it down yourself. Below the rim the lid falls on it.',
  behaviours: ['the crank gets harder', 'the lid flies open', 'the hand swings on its spring', 'push it down to close', 'the crank runs back if you stop'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { JackInTheBox, type JackInTheBoxHandle } from '@/components/jack-in-the-box';

const box = useRef<JackInTheBoxHandle>(null);

<JackInTheBox ref={box} title="Saved." detail="All of it." />
<button onClick={() => box.current?.open()}>Save</button>`,
  props: [
    { name: 'title', type: 'string', does: 'The large words on the card. Required.' },
    { name: 'detail', type: 'string', does: 'The small line under them.' },
    { name: 'onOpen', type: '() => void', does: 'Runs when the lid goes.' },
    { name: 'onClose', type: '() => void', does: 'Runs when the lid is shut again.' },
    { name: 'start', type: 'boolean', standard: 'false', does: 'Open to begin with.' },
    { name: 'sound', type: 'boolean', standard: 'false', does: 'The tune, the lid and the spring. Browsers allow it only after the first press on the page.' },
    { name: 'width', type: 'number', standard: '380', does: 'The widest it gets, in pixels. It shrinks with its parent.' },
    { name: 'turns', type: 'number', standard: '2.5', does: 'Turns until the lid goes.' },
    { name: 'heavy', type: 'number', standard: '12', does: 'How much harder the last turn is than the first.' },
    { name: 'spring', type: 'number', standard: '190', does: 'How hard the spring pushes.' },
    { name: 'wobble', type: 'number', standard: '32', does: 'How far and how long the hand swings.' },
    { name: 'ref', type: '{ open(), close(), knock(power), shine(lamp, lift?) }', does: 'Lets it out, shuts it in, bumps the box, and moves the light.' },
  ],
  options: [
    { prop: 'turns', name: 'Turns', react: 'turns = ', html: 'const turns = ', min: 0.5, max: 6, step: 0.5 },
    { prop: 'heavy', name: 'Harder', react: 'heavy = ', html: 'const heavy = ', min: 3, max: 50, step: 1 },
    { prop: 'spring', name: 'Spring', react: 'spring = ', html: 'const spring = ', min: 60, max: 500, step: 10 },
    { prop: 'wobble', name: 'Wobble', react: 'wobble = ', html: 'const wobble = ', min: 5, max: 90, step: 1 },
  ],
  traced: '.jack-hand',
  parts: [
    {
      name: 'Crank',
      selector: '.jack-crank',
      react: ['className="jack-crank"', 'crank.style.translate =', '.jack-crank {'],
      html: ['class="jack-crank"', 'crank.style.translate =', '.jack-crank {'],
    },
    {
      name: 'Hand',
      selector: '.jack-hand',
      react: ['className="jack-hand"', 'hand.style.translate =', '.jack-hand {'],
      html: ['class="jack-hand"', 'hand.style.translate =', '.jack-hand {'],
    },
  ],
  keys: [
    { press: 'Enter or Space on the crank', does: 'Winds it half a turn' },
    { press: 'Enter or Space on the hand', does: 'Pushes it down and shuts the lid' },
  ],
  calm: 'With reduced motion on, the hand is up or away. It does not swing.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer, removes its listeners and gives its shapes back to the graphics card.',
  mustNotBreak: [
    'The message is real text in a status, so it is read out.',
    'The hand cannot be reached while the lid is shut, nor the crank while it is open.',
    'Focus goes back to the crank when the lid is shut from the keyboard.',
    'It never opens by itself.',
    'When the hand hangs still it asks for no frames.',
  ],
  related: ['toast-stack', 'dialog-from-trigger', 'bell'],
};
