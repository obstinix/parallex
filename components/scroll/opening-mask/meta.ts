import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'opening-mask',
  name: 'Opening mask',
  exported: 'OpeningMask',
  group: 'Scroll',
  sentence: 'A small window in the page opens as you scroll until you are on the other side of it.',
  how: 'The scene is full size from the start, and a circle decides how much of it you see. The circle grows by a constant factor, not by a constant amount, which is what walking up to a window looks like. Meanwhile the scene gets a little smaller, so it seems to lie behind the wall.',
  behaviours: ['opens on scroll', 'reveal', 'parallax', 'porthole', 'scrubs forward and back'],
  inputs: ['scroll', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { OpeningMask } from '@/components/opening-mask';

<OpeningMask before={<h2>Look out</h2>} rim={<PortholeRing />}>
  <SeaAtNight />
</OpeningMask>`,
  props: [
    { name: 'before', type: 'ReactNode', does: 'What is on the wall around the window. Required.' },
    { name: 'children', type: 'ReactNode', does: 'The scene behind it, at full size. Required.' },
    { name: 'rim', type: 'ReactNode', does: 'Drawn round the hole, and grows with it. Use an SVG that overflows its box.' },
    { name: 'length', type: 'number', standard: '1.5', does: 'How much scrolling it takes to open, in heights of the window.' },
    { name: 'start', type: 'number', standard: '0.2', does: 'Radius of the closed window, as a share of the shorter side.' },
    { name: 'depth', type: 'number', standard: '0.35', does: 'How much larger the scene is while the window is small.' },
    { name: 'follow', type: 'number', standard: '14', does: 'How closely it follows the scroll. Smaller is softer.' },
  ],
  options: [
    { prop: 'length', name: 'Length', react: 'length = ', html: '--length: ', min: 0.5, max: 4, step: 0.1 },
    { prop: 'start', name: 'Start', react: 'start = ', html: 'const start = ', min: 0.03, max: 0.48, step: 0.01 },
    { prop: 'depth', name: 'Depth', react: 'depth = ', html: 'const depth = ', min: 0, max: 1.5, step: 0.05 },
    { prop: 'follow', name: 'Follow', react: 'follow = ', html: 'const follow = ', min: 2, max: 60, step: 1 },
  ],
  traced: '.opening-mask-rim',
  parts: [
    {
      name: 'Hole',
      selector: '.opening-mask-rim',
      react: ['<div className="opening-mask-hole">', 'const radius = small * (full / small) ** open;', 'hole.style.clipPath ='],
      html: ['<div class="opening-mask-hole">', 'const radius = small * (full / small) ** open;', 'hole.style.clipPath ='],
    },
    {
      name: 'Scene',
      selector: '.opening-mask-stage',
      react: ['<div className="opening-mask-scene">{children}</div>', 'scene.style.transform ='],
      html: ['<div class="opening-mask-scene">', 'scene.style.transform ='],
    },
    {
      name: 'Wall',
      selector: '.opening-mask-before',
      react: ['<div className="opening-mask-before">{before}</div>', "root.style.setProperty('--open', open.toFixed(4));"],
      html: ['<div class="opening-mask-before">', "root.style.setProperty('--open', open.toFixed(4));"],
    },
  ],
  keys: [{ press: 'Arrow, Page and Space keys', does: 'Scroll as they always do, and the window opens' }],
  calm: 'With reduced motion on, the window still answers to the scroll, since you move it yourself, but without any easing.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its scroll listener.',
  mustNotBreak: [
    'Scrolling is never taken over. Speed and direction stay with the reader.',
    'The scene is real content in the page, not a picture of it.',
    'It covers the whole stage when it is open, at any shape of window.',
    'It works forward and back, and from any place the page is opened at.',
    'The parent sets container-type: size, or the stage has no height to measure.',
  ],
  related: ['pinned-story', 'filings-wipe', 'zoom-into-detail'],
};
