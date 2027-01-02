import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'music-box',
  name: 'Music box',
  exported: 'MusicBox',
  group: 'Loading and 3D',
  sentence: 'A player you turn by hand. Crank it at any speed, backwards too, and set the pins yourself to write a tune.',
  how: 'The cylinder is the whole tune: forty beats around it and seventeen teeth along it. A pin that passes the comb lifts its tooth and lets it go, and that is the note. So the place in the tune is the angle of the cylinder, and nothing else keeps time. Press the crank and a spring turns it for two rounds, slower and slower at the end. Press the brass and you set a pin, or pull one out.',
  behaviours: ['turns at any speed, backwards too', 'set pins and write a tune', 'each tooth springs back', 'plays by itself until the spring is done', 'keeps turning when you let go'],
  inputs: ['drag', 'pointer', 'keyboard', 'time'],
  dependencies: [],
  demo: {},
  usage: `import { MusicBox, type Tune } from '@/components/music-box';

const tune: Tune = [[0, 7], [], [9], [7], [2, 4]];

<MusicBox label="Waiting music" tune={tune} sound onTune={(next) => console.log(next)} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the player. Required.' },
    { name: 'tune', type: 'number[][]', does: 'The teeth for each of the forty beats, counted from 0 on the left. Required.' },
    { name: 'onTune', type: '(tune: Tune) => void', does: 'Runs when a pin is set or pulled out, with the whole tune.' },
    { name: 'onNote', type: '(tooth: number) => void', does: 'Runs each time a tooth rings.' },
    { name: 'sound', type: 'boolean', standard: 'false', does: 'Lets you hear it. Browsers allow it only after the first press on the page.' },
    { name: 'width', type: 'number', standard: '420', does: 'The widest it gets, in pixels. It shrinks with its parent.' },
    { name: 'tempo', type: 'number', standard: '300', does: 'Beats a minute when it plays by itself.' },
    { name: 'drag', type: 'number', standard: '13', does: 'How soon the cylinder stops when you let go.' },
    { name: 'twang', type: 'number', standard: '15', does: 'How far a tooth jumps.' },
    { name: 'octave', type: 'number', standard: '523', does: 'The tone of the first tooth, in hertz.' },
    { name: 'ref', type: '{ play(), nudge(speed), shine(lamp, lift?) }', does: 'Starts or stops it, gives the cylinder a push, and moves the light.' },
  ],
  options: [
    { prop: 'tempo', name: 'Tempo', react: 'tempo = ', html: 'const tempo = ', min: 60, max: 900, step: 10 },
    { prop: 'drag', name: 'Hold back', react: 'drag = ', html: 'const drag = ', min: 3, max: 60, step: 1 },
    { prop: 'twang', name: 'Twang', react: 'twang = ', html: 'const twang = ', min: 4, max: 40, step: 1 },
    { prop: 'octave', name: 'Lowest tone', react: 'octave = ', html: 'const octave = ', min: 130, max: 1050, step: 1, unit: 'Hz' },
  ],
  traced: '.tunes-crank',
  parts: [
    {
      name: 'Cylinder',
      selector: '.tunes-roll',
      react: ['className="tunes-roll"', 'function toggle(beat', '.tunes-roll {'],
      html: ['class="tunes-roll"', 'function toggle(beat', '.tunes-roll {'],
    },
    {
      name: 'Crank',
      selector: '.tunes-crank',
      react: ['className="tunes-crank"', 'crank.style.translate =', '.tunes-crank {'],
      html: ['class="tunes-crank"', 'crank.style.translate =', '.tunes-crank {'],
    },
  ],
  keys: [
    { press: 'Left and right arrow', does: 'One beat back or on' },
    { press: 'Up and down arrow', does: 'Choose a tooth' },
    { press: 'Enter or Space on the cylinder', does: 'Sets a pin there, or pulls it out' },
    { press: 'Enter or Space on the crank', does: 'Plays or stops' },
  ],
  calm: 'With reduced motion on, the crank turns the cylinder a quarter at once, and the teeth do not shake.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its observer, removes its listeners, closes its sound and gives its shapes back to the graphics card.',
  mustNotBreak: [
    'The cylinder is a real slider that says the beat, the tooth and whether there is a pin.',
    'The cylinder stays under the finger that turns it.',
    'A note comes only from a pin that passes the comb.',
    'The sound is off until you turn it on.',
    'When the spring is done it asks for no frames.',
  ],
  related: ['dial', 'turntable', 'marble-machine'],
};
