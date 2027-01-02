import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'password-strength',
  name: 'Password strength',
  exported: 'PasswordStrength',
  group: 'Forms and numbers',
  sentence: 'Every letter brings bricks for the wall, if it is a good one. The sheep writes aaaa and is in the garden.',
  how: 'It estimates how many guesses a machine would need. Different kinds of characters count, repeats and runs like abc hardly do, and a word everybody uses is taken off again, also when you write it with zeros. Every three bits are one brick. The words under it are the time it would take at ten thousand million guesses a second.',
  behaviours: ['bricks fall', 'bounce a little', 'says how long', 'sees through tricks'],
  inputs: ['keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { PasswordStrength } from '@/components/password-strength';

<PasswordStrength label="New password" onRate={({ bits }) => setGood(bits > 60)} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the field. Required.' },
    { name: 'onRate', type: '(rating: { bits: number; says: string }) => void', does: 'Runs after every letter. 60 bits and more are good.' },
    { name: 'bits', type: 'number', standard: '3', does: 'How many bits one brick stands for.' },
    { name: 'gravity', type: 'number', standard: '2400', does: 'How fast bricks fall.' },
    { name: 'bounce', type: 'number', standard: '0.24', does: 'How much they jump when they land, from 0 to 1.' },
    { name: 'wide', type: 'number', standard: '7', does: 'Bricks side by side.' },
  ],
  options: [
    { prop: 'bits', name: 'Bits per brick', react: 'bits = ', html: 'const bits = ', min: 1.5, max: 16, step: 0.5 },
    { prop: 'gravity', name: 'Gravity', react: 'gravity = ', html: 'const gravity = ', min: 300, max: 9000, step: 100 },
    { prop: 'bounce', name: 'Bounce', react: 'bounce = ', html: 'const bounce = ', min: 0.02, max: 0.7, step: 0.02 },
    { prop: 'wide', name: 'Side by side', react: 'wide = ', html: 'const wide = ', min: 4, max: 20, step: 1 },
  ],
  traced: '.wall canvas',
  parts: [
    {
      name: 'Wall',
      selector: '.wall canvas',
      react: ['<canvas aria-hidden="true" />', 'const count = Math.min(most, Math.round(rating.bits / read().bits));', '.wall canvas {'],
      html: ['<canvas aria-hidden="true"></canvas>', 'const count = Math.min(most, Math.round(rating.bits / read().bits));', '.wall canvas {'],
    },
    {
      name: 'Field',
      selector: '.wall-field',
      react: ['<div className="wall-field">', 'function rate(text: string): Rating {', '.wall-field {'],
      html: ['<div class="wall-field">', 'function rate(text) {', '.wall-field {'],
    },
  ],
  keys: [
    { press: 'Letters', does: 'Bring bricks' },
    { press: 'Backspace', does: 'Takes them away' },
    { press: 'Tab', does: 'Goes to the button that shows what you typed' },
  ],
  calm: 'With reduced motion on, bricks are there or gone at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'What you type stays in the field. It is not stored, logged or sent.',
    'Password managers can fill it in and offer a new one.',
    'It advises and never forbids. That is for your form to decide.',
    'The verdict is in words and read out, not only in bricks.',
    'It is an estimate. Check against a list of leaked passwords on your server too.',
  ],
  related: ['one-time-code', 'split-and-settle', 'hold-to-confirm'],
};
