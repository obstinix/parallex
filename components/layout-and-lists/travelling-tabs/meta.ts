import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'travelling-tabs',
  name: 'Tabs with a travelling mark',
  exported: 'TravellingTabs',
  group: 'Layout and lists',
  sentence: 'The card and its tab are one single line. Choose another tab, and the bump runs along the edge like a wave.',
  how: 'The outline is one path, redrawn on every frame. Its two slopes are pulled by springs of their own, and the one in front is always the stiffer, so the bump stretches as it sets off and closes up as it arrives. The faster it runs, the flatter it gets.',
  behaviours: ['one line', 'stretches', 'flattens with speed', 'goes straight to the last one'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { TravellingTabs } from '@/components/travelling-tabs';

<TravellingTabs
  label="Menu"
  tabs={[
    { name: 'Breakfast', body: <Breakfast /> },
    { name: 'Lunch', body: <Lunch /> },
  ]}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the row of tabs for screen readers. Required.' },
    { name: 'tabs', type: '{ name: string; body: ReactNode }[]', does: 'The tabs and what they show. Required.' },
    { name: 'start', type: 'number', standard: '0', does: 'Which one is open at first, counted from 0.' },
    { name: 'height', type: 'number', standard: '54', does: 'Height of the tabs, in pixels.' },
    { name: 'lead', type: 'number', standard: '320', does: 'How hard the front slope is pulled.' },
    { name: 'trail', type: 'number', standard: '130', does: 'How hard the back slope is pulled.' },
    { name: 'damping', type: 'number', standard: '21', does: 'How soon both come to rest.' },
  ],
  options: [
    { prop: 'height', name: 'Height', react: 'height = ', html: 'const height = ', min: 36, max: 110, step: 1, unit: 'px' },
    { prop: 'lead', name: 'Front', react: 'lead = ', html: 'const lead = ', min: 30, max: 900, step: 10 },
    { prop: 'trail', name: 'Back', react: 'trail = ', html: 'const trail = ', min: 20, max: 900, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  traced: '.tabs-line',
  parts: [
    {
      name: 'Line',
      selector: '.tabs-sheet',
      react: ['<svg className="tabs-line" aria-hidden="true">', "path.setAttribute(", '.tabs-line path {'],
      html: ['<svg class="tabs-line" aria-hidden="true">', "path.setAttribute(", '.tabs-line path {'],
    },
    {
      name: 'Tabs',
      selector: '.tabs-list',
      react: ['role="tablist"', 'function choose(next: number, focus = false) {', '.tabs-list button {'],
      html: ['role="tablist"', 'function choose(next, focus = false) {', '.tabs-list button {'],
    },
  ],
  keys: [
    { press: 'Arrow left and right', does: 'Open the next tab or the one before' },
    { press: 'Home and End', does: 'Open the first or the last' },
    { press: 'Tab', does: 'Goes from the tab into its panel' },
  ],
  calm: 'With reduced motion on, the bump is at the new tab at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'Only the chosen tab is in the tab order, as in any tab list.',
    'The line stays closed, at the first and the last tab too.',
    'If the tabs do not fit they scroll sideways, and the bump goes with them.',
    'The panel changes at once and never waits for the line.',
    'Press quickly through all of them and it heads for the last one.',
  ],
  related: ['dial', 'snap-to-target', 'sheet-with-stops'],
};
