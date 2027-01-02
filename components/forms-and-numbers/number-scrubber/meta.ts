import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'number-scrubber',
  name: 'Number scrubber',
  exported: 'NumberScrubber',
  group: 'Forms and numbers',
  sentence: 'Take hold of the number and pull. The tape runs under it, and the egg cooks as you go.',
  how: 'The tape has a place between the steps, and the number is the nearest one. Throw it and it runs on, slows down and drops into a step. If you need an exact number, press it once and it turns into a text field. The place between is given out too, which is why the yolk does not jump.',
  behaviours: ['drag the number', 'runs on', 'drops into a step', 'press to type'],
  inputs: ['drag', 'keyboard', 'pointer'],
  dependencies: [],
  demo: {},
  usage: `import { NumberScrubber } from '@/components/number-scrubber';

const [size, setSize] = useState(16);

<NumberScrubber label="Font size" min={8} max={96} value={size} onChange={setSize} say={(size) => \`\${size} px\`} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the number for screen readers. Required.' },
    { name: 'value', type: 'number', does: 'The number. Required.' },
    { name: 'onChange', type: '(value: number) => void', does: 'Runs at every step it passes. Required.' },
    { name: 'min', type: 'number', does: 'The smallest number. Required.' },
    { name: 'max', type: 'number', does: 'The largest. Required.' },
    { name: 'onMove', type: '(place: number) => void', does: 'Runs on every frame that moves, with the place between two steps.' },
    { name: 'say', type: '(number: number) => string', does: 'How the number is written, here as minutes and seconds.' },
    { name: 'step', type: 'number', standard: '1', does: 'Smallest step.' },
    { name: 'spacing', type: 'number', standard: '9', does: 'Distance between two marks, in pixels.' },
    { name: 'friction', type: 'number', standard: '4.2', does: 'How soon the tape stops.' },
    { name: 'grip', type: 'number', standard: '0.55', does: 'How far the tape moves with your hand. Lower is finer.' },
  ],
  options: [
    { prop: 'spacing', name: 'Spacing', react: 'spacing = ', html: 'const spacing = ', min: 4, max: 40, step: 1, unit: 'px' },
    { prop: 'friction', name: 'Friction', react: 'friction = ', html: 'const friction = ', min: 0.3, max: 16, step: 0.1 },
    { prop: 'grip', name: 'Grip', react: 'grip = ', html: 'const grip = ', min: 0.05, max: 2.5, step: 0.05 },
  ],
  traced: '.scrubber-number',
  parts: [
    {
      name: 'Number',
      selector: '.scrubber-number',
      react: ['role="spinbutton"', 'function tell() {', '.scrubber-number {'],
      html: ['role="spinbutton"', 'function tell() {', '.scrubber-number {'],
    },
    {
      name: 'Tape',
      selector: '.scrubber-tape',
      react: ['<svg className="scrubber-tape" aria-hidden="true">', 'const long = tall *', '.scrubber-tape {'],
      html: ['<svg class="scrubber-tape" aria-hidden="true">', 'const long = tall *', '.scrubber-tape {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Go one step' },
    { press: 'Page up and Page down', does: 'Go six steps, one long mark' },
    { press: 'Home and End', does: 'Go to the smallest or the largest' },
    { press: 'Enter or a digit', does: 'Lets you type. Enter again keeps it, Escape does not' },
  ],
  calm: 'With reduced motion on, the tape stops where you let go and steps do not glide.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'It is a spin button with a value in words.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'A press is not a drag. It opens the field.',
    'What you type is brought to the nearest step and into the limits.',
    'At the ends the tape gives a little and comes back.',
  ],
  related: ['vertical-wheel', 'dial', 'range-with-histogram'],
};
