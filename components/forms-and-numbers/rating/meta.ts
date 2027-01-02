import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'rating',
  name: 'Rating',
  exported: 'Rating',
  group: 'Forms and numbers',
  sentence: 'Five stars that light up one after another. Run across them to try a number, press to keep it, press again to take it back.',
  how: 'A star with five points looks the same after a fifth of a turn. So each star that lights up turns by exactly that much, on a spring, and comes to rest as if it had never moved. The next one waits a moment for the one before it. Going down, they go out from the far end, so the row always empties the way it was filled.',
  behaviours: ['shows a number before you choose', 'one after another', 'turns and settles', 'press again to clear'],
  inputs: ['pointer', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { Rating } from '@/components/rating';

<Rating label="How was the soup?" onValueChange={(value) => console.log(value)} />`,
  props: [
    { name: 'label', type: 'string', does: 'The question. Screen readers read it, so write it on the page too. Required.' },
    { name: 'value', type: 'number', does: 'Sets it from outside. 0 is no answer. Leave it out to let it keep its own.' },
    { name: 'defaultValue', type: 'number', standard: '0', does: 'The value at first.' },
    { name: 'onValueChange', type: '(value: number) => void', does: 'Runs when one is chosen or taken back.' },
    { name: 'stars', type: 'number', standard: '5', does: 'How many there are.' },
    { name: 'says', type: '(value: number) => string', does: 'What a screen reader says for each star. "3 of 5" if you leave it out.' },
    { name: 'name', type: 'string', does: 'Its name in a form.' },
    { name: 'climb', type: 'number', standard: '0', does: 'How much lower each star hangs than the one before, in pixels.' },
    { name: 'size', type: 'number', standard: '62', does: 'Width of a star, in pixels. They get smaller where there is no room.' },
    { name: 'gap', type: 'number', standard: '8', does: 'Room between them, in pixels.' },
    { name: 'lag', type: 'number', standard: '46', does: 'How long each waits for the one before, in milliseconds.' },
    { name: 'stiffness', type: 'number', standard: '190', does: 'How hard they turn.' },
    { name: 'damping', type: 'number', standard: '11', does: 'How soon they come to rest.' },
  ],
  options: [
    { prop: 'size', name: 'Size', react: 'size = ', html: 'const size = ', min: 28, max: 84, step: 2, unit: 'px' },
    { prop: 'gap', name: 'Gap', react: 'gap = ', html: 'const gap = ', min: 0, max: 30, step: 1, unit: 'px' },
    { prop: 'lag', name: 'Lag', react: 'lag = ', html: 'const lag = ', min: 0, max: 400, step: 2, unit: 'ms' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 600, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 40, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.stars label:last-child g',
  parts: [
    {
      name: 'Star',
      selector: '.stars label',
      react: ['<path className="stars-lit" d={star} />', 'group.style.transform = ', '.stars .stars-lit {'],
      html: ['<path class="stars-lit"', 'group.style.transform = ', '.stars .stars-lit {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'One more, or one less' },
    { press: 'Backspace, Delete or 0', does: 'Takes the answer back' },
  ],
  calm: 'With reduced motion on, the stars change colour at once and do not turn.',
  cleanUp: 'On unmount it cancels its animation frame and removes its listeners.',
  mustNotBreak: [
    'It is a group of real radio buttons with a question, so it works in a form and with the keyboard.',
    'Running across it shows a number but chooses nothing.',
    'No answer is not the same as one star, and can be had back.',
    'It takes its colours from --star and --star-lit.',
    'At rest it asks for no frames.',
  ],
  related: ['checkbox', 'dial', 'segmented-control'],
};
