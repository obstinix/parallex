import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'morphing-word',
  name: 'Morphing word',
  exported: 'MorphingWord',
  group: 'Text',
  sentence: 'One word melts into the other as you move across it. Stop halfway, and it stays halfway.',
  how: 'For each word it measures how far every spot is from the nearest edge, and keeps a soft copy of the word beside that. Near either end it mixes the distances, in the middle it mixes the soft copies, and both times it draws the line at one height. So there is a real shape with sharp edges at every moment, and no letter fades. Halfway it swells a little and sways, as metal does before it sets.',
  behaviours: ['word turns into word', 'scrubs both ways', 'follows the pointer', 'molten in the middle'],
  inputs: ['pointer', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { MorphingWord } from '@/components/morphing-word';

<MorphingWord words={['Ebb', 'Flow']} />`,
  props: [
    { name: 'words', type: '[string, ...string[]]', does: 'Two words or more, from left to right. Short ones are larger. Required.' },
    { name: 'height', type: 'number', standard: '260', does: 'Height of the word, in pixels.' },
    { name: 'melt', type: 'number', standard: '5', does: 'How much it swells halfway, in pixels.' },
    { name: 'sway', type: 'number', standard: '9', does: 'How far it sways halfway, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '120', does: 'How closely it follows you.' },
    { name: 'damping', type: 'number', standard: '20', does: 'How soon it settles.' },
  ],
  options: [
    { prop: 'height', name: 'Height', react: 'height = ', html: 'const height = ', min: 80, max: 520, step: 10, unit: 'px' },
    { prop: 'melt', name: 'Melt', react: 'melt = ', html: 'const melt = ', min: 0.5, max: 30, step: 0.5, unit: 'px' },
    { prop: 'sway', name: 'Sway', react: 'sway = ', html: 'const sway = ', min: 0.5, max: 50, step: 0.5, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 10, max: 600, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.morph',
  parts: [
    {
      name: 'Word',
      selector: '.morph',
      react: ['<canvas aria-hidden="true" />', 'vec2 both = mix(a, b, smoothstep(0.0, 1.0, share));', '.morph {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'vec2 both = mix(a, b, smoothstep(0.0, 1.0, share));', '.morph {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Go a tenth of the way on or back' },
    { press: 'Home and End', does: 'Go to the first or the last word' },
  ],
  calm: 'With reduced motion on, only whole words are shown, and one changes to the other at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'Screen readers hear the word it is closest to.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'Edges stay sharp at every stage and on every screen.',
    'It uses the font of the place you put it in, once that has loaded.',
    'Without WebGL 2 nothing is drawn. Keep the words in your text as well if they matter.',
  ],
  related: ['words-in-filings', 'scramble', 'dissolve-and-reform'],
};
