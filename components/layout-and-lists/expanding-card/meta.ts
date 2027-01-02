import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'expanding-card',
  name: 'Expanding card',
  exported: 'ExpandingCard',
  group: 'Layout and lists',
  sentence: 'A small card that opens into the full picture. What was in it grows with it, and you can push it shut again.',
  how: 'The card is laid out at its real size in every frame, so nothing in it is ever stretched. One number from 0 to 1 says how open it is. Your content reads it as the CSS variable --share and decides what it does with the room. A pull down moves the same number with your hand.',
  behaviours: ['opens in place', 'drag to close', 'can be interrupted', 'content never stretches'],
  inputs: ['pointer', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { ExpandingCard } from '@/components/expanding-card';

<div style={{ height: 520 }}>
  <ExpandingCard label="Kiln 2" more={<FiringStages />}>
    <h3>Kiln 2</h3>
    <FiringCurve />
  </ExpandingCard>
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the card, also in its button. Required.' },
    { name: 'children', type: 'ReactNode', does: 'What is there in both sizes. Use --share in its CSS to move and size it. Required.' },
    { name: 'more', type: 'ReactNode', does: 'What appears when there is room for it. Required.' },
    { name: 'width', type: 'number', standard: '264', does: 'Width of the closed card, in pixels.' },
    { name: 'height', type: 'number', standard: '176', does: 'Height of the closed card, in pixels.' },
    { name: 'radius', type: 'number', standard: '24', does: 'Corner radius. It stays the same while the card grows.' },
    { name: 'margin', type: 'number', standard: '20', does: 'Space left round the open card, inside its parent.' },
    { name: 'stiffness', type: 'number', standard: '300', does: 'How hard it is pulled open or shut.' },
    { name: 'damping', type: 'number', standard: '31', does: 'How soon it settles.' },
  ],
  options: [
    { prop: 'width', name: 'Width', react: 'width = ', html: 'const width = ', min: 180, max: 420, step: 4, unit: 'px' },
    { prop: 'height', name: 'Height', react: 'height = ', html: 'const height = ', min: 140, max: 320, step: 4, unit: 'px' },
    { prop: 'radius', name: 'Radius', react: 'radius = ', html: 'const radius = ', min: 3, max: 80, step: 1, unit: 'px' },
    { prop: 'margin', name: 'Margin', react: 'margin = ', html: 'const margin = ', min: 0, max: 80, step: 4, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.expanding-cross',
  parts: [
    {
      name: 'Card',
      selector: '.expanding-card',
      react: ['<section className="expanding-card" aria-label={label}>', 'card.style.width =', 'card.style.height =', '.expanding-card {'],
      html: ['<section class="expanding-card"', 'card.style.width =', 'card.style.height =', '.expanding-card {'],
    },
    {
      name: 'What stays',
      selector: '.expanding-stays',
      react: ['<div className="expanding-stays">{children}</div>', "card.style.setProperty('--share',"],
      html: ['<div class="expanding-stays">', "card.style.setProperty('--share',"],
    },
    {
      name: 'What appears',
      selector: '.expanding-more',
      react: ['<div className="expanding-more" inert={!open}>{more}</div>', '.expanding-more {'],
      html: ['<div class="expanding-more" inert>', '.expanding-more {'],
    },
  ],
  keys: [
    { press: 'Space or Enter', does: 'Opens the card, and closes it again' },
    { press: 'Escape', does: 'Closes it' },
  ],
  calm: 'With reduced motion on, the card changes size at once. A pull still moves it with your hand.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'One button opens and closes it, and says which of the two it will do.',
    'What only shows when open is inert while the card is closed.',
    'Pressing it again on the way turns it round from where it is, at the speed it has.',
    'Text and lines are never stretched.',
    'Links and buttons inside keep working while the card is open.',
  ],
  related: ['shared-element', 'sortable-list', 'sheet-with-stops'],
};
