import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'split-and-settle',
  name: 'Split and settle',
  exported: 'SplitAndSettle',
  group: 'Text',
  sentence: 'Letters as lead type. They drop onto the line one by one, and a heavy W makes the i beside it jump.',
  how: 'Every letter is a body with a weight taken from its own width. It falls, hits the line and bounces, a wide letter less than a narrow one. Each landing also shakes the letters that lie there already, more the closer and lighter they are. Pressing tips the line out and sets the next one.',
  behaviours: ['falls into place', 'letters have weight', 'neighbours react', 'changes the text'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SplitAndSettle } from '@/components/split-and-settle';

<h1 style={{ fontSize: 96 }}>
  <SplitAndSettle lines={['Type is heavy', 'Mind your toes']} />
</h1>`,
  props: [
    { name: 'lines', type: 'string[]', does: 'What is set, one line after the other. Each must fit on one line. Required.' },
    { name: 'gravity', type: 'number', standard: '5200', does: 'How hard the letters fall, in pixels a second squared.' },
    { name: 'bounce', type: 'number', standard: '0.36', does: 'How much speed is left after a landing.' },
    { name: 'knock', type: 'number', standard: '0.3', does: 'How much a landing shakes the others.' },
    { name: 'apart', type: 'number', standard: '0.05', does: 'Seconds between two letters, more or less.' },
    { name: 'drop', type: 'number', standard: '1.6', does: 'Height they fall from, in sizes of the text.' },
  ],
  options: [
    { prop: 'gravity', name: 'Gravity', react: 'gravity = ', html: 'const gravity = ', min: 400, max: 16000, step: 100 },
    { prop: 'bounce', name: 'Bounce', react: 'bounce = ', html: 'const bounce = ', min: 0.02, max: 0.85, step: 0.02 },
    { prop: 'knock', name: 'Knock', react: 'knock = ', html: 'const knock = ', min: 0.02, max: 0.9, step: 0.02 },
    { prop: 'apart', name: 'Apart', react: 'apart = ', html: 'const apart = ', min: 0.01, max: 0.3, step: 0.01, unit: 's' },
  ],
  traced: '.settle-letter',
  parts: [
    {
      name: 'Letters',
      selector: '.settle-letter',
      react: ['className="settle-letter"', 'sort.vy = speed > 90 ? -speed * (bounce / sort.mass ** 0.4) : 0;', '.settle-letter {'],
      html: ["className: 'settle-letter'", 'sort.vy = speed > 90 ? -speed * (bounce / sort.mass ** 0.4) : 0;', '.settle-letter {'],
    },
    {
      name: 'Line',
      selector: '.settle',
      react: ['className="settle"', 'const much = speed * knock * Math.exp(-Math.abs(far) * 1.3)', '.settle {'],
      html: ['class="settle"', 'const much = speed * knock * Math.exp(-Math.abs(far) * 1.3)', '.settle {'],
    },
  ],
  keys: [{ press: 'Space or Enter', does: 'Tips the line out and sets the next' }],
  calm: 'With reduced motion on, the next line is simply there.',
  cleanUp: 'On unmount it cancels its animation frame.',
  mustNotBreak: [
    'It does not play by itself. The first line is there from the start.',
    'The whole line is read out as one text, once. The single letters are hidden from screen readers.',
    'Nothing around it moves while the letters do.',
    'Ten fast presses end on a clean line.',
    'It takes font, size and colour from where you put it.',
  ],
  related: ['weight-by-distance', 'scramble', 'typewriter'],
};
