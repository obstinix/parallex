import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'horizontal-passage',
  name: 'Horizontal passage',
  exported: 'HorizontalPassage',
  group: 'Scroll',
  sentence: 'You scroll down and walk along a dinner table, seen from above. The bottles lean away from you as you pass.',
  how: 'The section is as tall as its content is wide, so your scrollbar stays honest and every pixel counts. Whatever you mark with data-across is told where it is between the two edges of the view, from -1 to 1. Here that leans the bottles, disc by disc, the way tall things look from above.',
  behaviours: ['driven by scroll', 'sideways', 'perspective', 'goes to focus'],
  inputs: ['scroll', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { HorizontalPassage } from '@/components/horizontal-passage';

<div style={{ containerType: 'size', height: '100vh', overflowY: 'auto' }}>
  <HorizontalPassage>
    <Room /><Room /><Room data-across />
  </HorizontalPassage>
</div>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'What you walk past, side by side. It may be as wide as you like. Required.' },
    { name: 'pace', type: 'number', standard: '1.3', does: 'Pixels sideways for each pixel you scroll.' },
    { name: 'wait', type: 'number', standard: '0.2', does: 'How long it stands still at both ends, in heights of the view.' },
    { name: 'follow', type: 'number', standard: '11', does: 'How closely it follows the scroll. Lower is softer.' },
  ],
  options: [
    { prop: 'pace', name: 'Pace', react: 'pace = ', html: 'const pace = ', min: 0.3, max: 4, step: 0.1 },
    { prop: 'wait', name: 'Wait at the ends', react: 'wait = ', html: 'const wait = ', min: 0.05, max: 1.5, step: 0.05 },
    { prop: 'follow', name: 'Follow', react: 'follow = ', html: 'const follow = ', min: 3, max: 40, step: 1 },
  ],
  traced: '.passage-track',
  parts: [
    {
      name: 'Table',
      selector: '.meal-table',
      react: ['<div className="passage-track">{children}</div>', 'track.style.transform =', '.passage-track {'],
      html: ['<div class="passage-track">', 'track.style.transform =', '.passage-track {'],
    },
    {
      name: 'Bottles',
      selector: '.stand',
      react: ["track.querySelectorAll<HTMLElement>('[data-across]')", "element.style.setProperty('--across', across.toFixed(4));"],
      html: ["track.querySelectorAll('[data-across]')", "element.style.setProperty('--across', across.toFixed(4));"],
    },
  ],
  keys: [
    { press: 'Arrow, Page and Space keys', does: 'Scroll as they always do' },
    { press: 'Tab', does: 'Goes to the next link and brings it into view' },
  ],
  calm: 'With reduced motion on, the table moves exactly with the page and nothing glides after it.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'Scrolling is never taken over. There is a real scrollbar with a real length.',
    'Tabbing to something far along the track scrolls there.',
    'Content that grows or a window that changes is measured again.',
    'If everything fits, it is an ordinary section.',
    'It finds the element that scrolls by itself, whether that is the window or a box.',
  ],
  related: ['pinned-story', 'opening-mask', 'drag-hint'],
};
