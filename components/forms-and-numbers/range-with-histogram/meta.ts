import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'range-with-histogram',
  name: 'Range with a histogram',
  exported: 'RangeWithHistogram',
  group: 'Forms and numbers',
  sentence: 'Pull the arms of the sofa to the lengths you would take. The bars above show how many there are, before you let go.',
  how: 'The bars tell you where pulling is worth it. Every bar has a spring of its own, and stands up when the range reaches its middle, so a quick pull runs through them like a hand along a fence. The arms follow your hand exactly, and glide only when you press the track or use the keys.',
  behaviours: ['two handles', 'bars stand up', 'drag or press', 'never cross'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { RangeWithHistogram } from '@/components/range-with-histogram';

const [value, setValue] = useState<[number, number]>([40, 90]);

<RangeWithHistogram
  label="Price"
  counts={[2, 5, 9, 14, 11, 6, 3, 1]}
  from={0}
  to={160}
  value={value}
  onChange={setValue}
  say={(price) => \`\${price} euros\`}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the range for screen readers. Required.' },
    { name: 'counts', type: 'number[]', does: 'How many there are, in equal slices from the smallest to the largest. Required.' },
    { name: 'from', type: 'number', does: 'The smallest number on the scale. Required.' },
    { name: 'to', type: 'number', does: 'The largest. Required.' },
    { name: 'value', type: '[low: number, high: number]', does: 'The chosen range. Required.' },
    { name: 'onChange', type: '(value: [number, number]) => void', does: 'Runs at every step while you drag. Required.' },
    { name: 'say', type: '(number: number) => string', does: 'Turns a number into words for screen readers, with its unit.' },
    { name: 'step', type: 'number', standard: '5', does: 'Smallest step.' },
    { name: 'height', type: 'number', standard: '130', does: 'Height of the bars, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '260', does: 'How quickly bars stand up and handles glide.' },
    { name: 'damping', type: 'number', standard: '18', does: 'How soon they stand still.' },
  ],
  options: [
    { prop: 'step', name: 'Step', react: 'step = ', html: 'const step = ', min: 3, max: 40, step: 1 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 900, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.spread-thumb:last-child',
  parts: [
    {
      name: 'Bars',
      selector: '.spread-bars',
      react: ['<div className="spread-bars" aria-hidden="true"', "bar.style.setProperty('--in',", '.spread-bars i {'],
      html: ['<div class="spread-bars" aria-hidden="true"', "bar.style.setProperty('--in',", '.spread-bars i {'],
    },
    {
      name: 'Arms',
      selector: '.spread-thumb',
      react: ['className="spread-thumb"', 'function put(which: number, number: number) {', '.spread-thumb {'],
      html: ['class="spread-thumb"', 'function put(which, number) {', '.spread-thumb {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Goes from one end to the other' },
    { press: 'Arrow keys', does: 'Move it by one step' },
    { press: 'Page up and Page down', does: 'Move it by five steps' },
    { press: 'Home and End', does: 'Move it as far as it goes' },
  ],
  calm: 'With reduced motion on, bars and handles are where they belong at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The two ends are two sliders, each with its own limits, and they are announced as such.',
    'They may meet but never change sides, and can always be pulled apart again.',
    'A press on the track moves the nearer end.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'The bars are a help for the eye. The result is also there in words.',
  ],
  related: ['volume', 'dial', 'number-scrubber'],
};
