import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'date-range',
  name: 'Date range',
  exported: 'DateRange',
  group: 'Forms and numbers',
  sentence: 'The days you choose are one ribbon. Pull its end to another week, and it runs along the rows to get there.',
  how: 'The ribbon has only two numbers, where it begins and where it ends, counted in days from the top left corner. Springs pull them. What you see are the pieces of it that fall into each week, so going from Tuesday to Friday next week fills this row first and then the next, like water.',
  behaviours: ['flows along the weeks', 'previews the end', 'any order', 'turns the page'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { DateRange } from '@/components/date-range';

const [days, setDays] = useState<[string | null, string | null]>([null, null]);

<DateRange label="Holiday" month="2027-05" value={days} onChange={setDays} />`,
  props: [
    { name: 'label', type: 'string', does: 'Names the calendar for screen readers. Required.' },
    { name: 'month', type: 'string', does: "Which month to open with, as '2027-05'. Required." },
    { name: 'value', type: '[from: string | null, to: string | null]', does: "The chosen days, as '2027-05-11'. Required." },
    { name: 'onChange', type: '(value: [string | null, string | null]) => void', does: 'Runs after the first press with one day, after the second with both, the earlier one first. Required.' },
    { name: 'stiffness', type: 'number', standard: '230', does: 'How quickly the ribbon runs.' },
    { name: 'damping', type: 'number', standard: '22', does: 'How soon it lies still.' },
    { name: 'inset', type: 'number', standard: '4', does: 'Space between the ribbon and the next row, in pixels.' },
  ],
  options: [
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 800, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 70, step: 1 },
    { prop: 'inset', name: 'Inset', react: 'inset = ', html: 'const inset = ', min: 3, max: 18, step: 1, unit: 'px' },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.lend-ribbon',
  parts: [
    {
      name: 'Ribbon',
      selector: '.lend-month',
      react: ['<svg className="lend-ribbon" aria-hidden="true">', 'const left = Math.max(from, row * 7) - row * 7;', '.lend-ribbon path {'],
      html: ['<svg class="lend-ribbon" aria-hidden="true">', 'const left = Math.max(from, row * 7) - row * 7;', '.lend-ribbon path {'],
    },
    {
      name: 'Month',
      selector: '.lend-head',
      react: ['<strong aria-live="polite">{monthName(month)}</strong>', 'function weeksOf(month: string) {', '.lend-head {'],
      html: ['<strong aria-live="polite">', 'function weeksOf(month) {', '.lend-head {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Go a day or a week, also into the next month' },
    { press: 'Home and End', does: 'Go to Monday or Sunday' },
    { press: 'Page up and Page down', does: 'Go a month' },
    { press: 'Enter or Space', does: 'Chooses the first day, then the last' },
  ],
  calm: 'With reduced motion on, the ribbon lies where it belongs at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'Dates are strings without a time, so no time zone can move them by a day.',
    'The second press may be before the first. They are put in order.',
    'The calendar always has six rows, so nothing below it jumps.',
    'Every day is read out with its weekday and its month.',
    'Only one day is in the tab order.',
  ],
  related: ['range-with-histogram', 'vertical-wheel', 'segmented-control'],
};
