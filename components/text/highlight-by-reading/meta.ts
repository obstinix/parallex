import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'highlight-by-reading',
  name: 'Highlight by reading',
  exported: 'HighlightByReading',
  group: 'Text',
  sentence: 'A marker that reads along at the pace of a person. Long words take longer, and a full stop is a breath.',
  how: 'It counts the syllables of each word by its groups of vowels and gives every syllable its time, so the marker slows down over breakfast and runs over on. Inside a word it moves quickly and then rests, which is what eyes do. Press any word, and it goes on from there.',
  behaviours: ['reads along', 'marker pen', 'jump to a word', 'can wait'],
  inputs: ['pointer', 'keyboard', 'time'],
  dependencies: [],
  demo: {},
  usage: `import { HighlightByReading } from '@/components/highlight-by-reading';

<HighlightByReading text="Wind the clock on Sunday, before breakfast." />`,
  props: [
    { name: 'text', type: 'string', does: 'What is read. Plain text, in any length. Required.' },
    { name: 'pace', type: 'number', standard: '205', does: 'Words a minute. People read aloud at about 150 and silently at about 240.' },
    { name: 'breath', type: 'number', standard: '420', does: 'Pause after a sentence, in milliseconds. A comma takes a little less than half.' },
    { name: 'hand', type: 'number', standard: '0.7', does: 'How uneven the marker is, from 0 to 1.' },
  ],
  options: [
    { prop: 'pace', name: 'Pace', react: 'pace = ', html: 'const pace = ', min: 40, max: 900, step: 5 },
    { prop: 'breath', name: 'Breath', react: 'breath = ', html: 'const breath = ', min: 20, max: 1500, step: 10, unit: 'ms' },
    { prop: 'hand', name: 'Hand', react: 'hand = ', html: 'const hand = ', min: 0.1, max: 2.5, step: 0.1 },
  ],
  traced: '.reading p',
  parts: [
    {
      name: 'Marker',
      selector: '.reading-marks i',
      react: ['<div className="reading-marks" aria-hidden="true" />', 'mark.style.width =', '.reading-marks i {'],
      html: ['<div class="reading-marks" aria-hidden="true"></div>', 'mark.style.width =', '.reading-marks i {'],
    },
    {
      name: 'Words',
      selector: '.reading p span',
      react: ['<span key={index}>{word} </span>', 'const beats = (word: string) =>', '.reading p span {'],
      html: ['`<span>${word} </span>`', 'const beats = (word) =>', '.reading p span {'],
    },
  ],
  keys: [
    { press: 'Space or Enter on the button', does: 'Starts and waits' },
    { press: 'Arrow left and right', does: 'Go one word back or on' },
    { press: 'Arrow up and down', does: 'Go to the sentence before or after' },
  ],
  calm: 'With reduced motion on, whole words are marked one after the other and nothing slides.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'It is an ordinary paragraph. It can be selected, searched and read out.',
    'It starts only when asked.',
    'Marked text stays dark on the light marker, by day and by night.',
    'When the window changes, the marks follow the new lines.',
    'At the end, the button starts again from the top.',
  ],
  related: ['typewriter', 'parting-text', 'pinned-story'],
};
