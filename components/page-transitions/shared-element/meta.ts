import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'shared-element',
  name: 'Shared element',
  exported: 'SharedElement',
  group: 'Page transitions',
  sentence: 'The picture you pressed is the picture on the next page. It flies there, and you can call it back halfway.',
  how: 'List and page are both laid out for real, and a copy of the picture travels between the two places. One number says how far along it is. A spring moves that number to 1 or back to 0, so turning round halfway is only a new goal, and the page text follows the same number.',
  behaviours: ['moves between two pages', 'can be interrupted', 'grows from a list', 'hero'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SharedElement } from '@/components/shared-element';

<div style={{ height: 520 }}>
  <SharedElement
    label="Four bridges"
    items={bridges.map((bridge) => ({
      name: bridge.name,
      picture: <img src={bridge.src} alt="" />,
      page: <p>{bridge.text}</p>,
    }))}
  />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the area for screen readers. Required.' },
    { name: 'items', type: '{ name: string; picture: ReactNode; page: ReactNode }[]', does: 'What is in the list, and the page behind each. The picture is drawn to fill any shape. Required.' },
    { name: 'stiffness', type: 'number', standard: '340', does: 'How hard the picture is pulled to its place.' },
    { name: 'damping', type: 'number', standard: '33', does: 'How soon it settles.' },
    { name: 'slide', type: 'number', standard: '26', does: 'How far the text of the page rises as it arrives, in pixels.' },
  ],
  options: [
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 600, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
    { prop: 'slide', name: 'Slide', react: 'slide = ', html: 'const slide = ', min: 0, max: 160, step: 2, unit: 'px' },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.shared-carrier',
  parts: [
    {
      name: 'Travelling picture',
      selector: '.shared-carrier',
      react: ['className="shared-carrier"', 'transform: `translate(${mix(from.x, to.x)}px, ${mix(from.y, to.y)}px)`,', 'share += speed * seconds;', '.shared-carrier {'],
      html: ['<div class="shared-carrier"', 'transform: `translate(${mix(from.x, to.x)}px, ${mix(from.y, to.y)}px)`,', 'share += speed * seconds;', '.shared-carrier {'],
    },
    {
      name: 'List',
      selector: '.shared-list',
      react: ['<ul className="shared-list"', '.shared-list {'],
      html: ['<ul class="shared-list">', '.shared-list {'],
    },
    {
      name: 'Page',
      selector: '.shared-page',
      react: ['<article className="shared-page"', '.shared-text {'],
      html: ['<article class="shared-page"', '.shared-text {'],
    },
  ],
  keys: [
    { press: 'Space or Enter', does: 'Opens the focused item' },
    { press: 'Escape', does: 'Goes back to the list, also halfway' },
  ],
  calm: 'With reduced motion on, page and list change places at once.',
  cleanUp: 'On unmount it cancels its animation frame and disconnects its ResizeObserver.',
  mustNotBreak: [
    'Opening moves the focus to the heading of the page, and going back returns it to the item it came from.',
    'The side you cannot see is inert.',
    'Going back in the middle of a flight turns the picture round from where it is, at the speed it has.',
    'The picture is redrawn at every size and never stretched.',
    'It stays right when the window changes size in the middle of a flight.',
  ],
  related: ['filings-wipe', 'expanding-card', 'dialog-from-trigger'],
};
