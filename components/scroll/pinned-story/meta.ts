import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'pinned-story',
  name: 'Pinned story',
  exported: 'PinnedStory',
  group: 'Scroll',
  sentence: 'One picture stays while you scroll, and the scroll works it. Here it pushes a key into a lock.',
  how: 'A tall box holds a stage that sticks to the window. How far the box has passed is one number from 0 to 1, and you draw your picture from that number. The number rests for a moment at each step, so a step can be read without hitting one exact spot with the wheel.',
  behaviours: ['scroll drives a scene', 'sticky', 'steps', 'scrubs forward and back'],
  inputs: ['scroll', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { PinnedStory } from '@/components/pinned-story';

<PinnedStory
  steps={[
    { title: 'Locked', text: 'Five pins stand across the gap.' },
    { title: 'The key goes in', text: 'Every cut lifts a pin.' },
  ]}
  onProgress={(progress) => drawLock(progress)}
>
  <LockDrawing />
</PinnedStory>`,
  props: [
    { name: 'steps', type: '{ title: string; text: string }[]', does: 'What is said, in order. At least two. Required.' },
    { name: 'children', type: 'ReactNode', does: 'The picture. It can also use the CSS variable --progress. Required.' },
    { name: 'onProgress', type: '(progress: number) => void', does: 'Runs on each frame that changes, with a number from 0 to 1.' },
    { name: 'length', type: 'number', standard: '0.9', does: 'How much scrolling a step takes, in heights of the window.' },
    { name: 'follow', type: 'number', standard: '16', does: 'How closely the picture follows the scroll. Smaller is softer.' },
    { name: 'rest', type: 'number', standard: '0.3', does: 'Share of each step during which nothing moves, so that it can be read.' },
  ],
  options: [
    { prop: 'length', name: 'Length', react: 'length = ', html: '--length: ', min: 0.3, max: 3, step: 0.1 },
    { prop: 'follow', name: 'Follow', react: 'follow = ', html: 'const follow = ', min: 2, max: 60, step: 1 },
    { prop: 'rest', name: 'Rest', react: 'rest = ', html: 'const rest = ', min: 0, max: 0.9, step: 0.05 },
  ],
  traced: '.lock-key',
  parts: [
    {
      name: 'Picture',
      selector: '.pinned-scene',
      react: ['<div className="pinned-scene">{children}</div>', 'moved(even);', '.pinned-scene {'],
      html: ['<div class="pinned-scene">', 'moved(even);', '.pinned-scene {'],
    },
    {
      name: 'Steps',
      selector: '.pinned-steps',
      react: ['<ol className="pinned-steps">', 'if (next !== step) reached((step = next));', '.pinned-steps li {'],
      html: ['<ol class="pinned-steps">', 'if (next !== step) reached((step = next));', '.pinned-steps li {'],
    },
    {
      name: 'Marks',
      selector: '.pinned-marks',
      react: ['className="pinned-marks"', "mark.style.setProperty('--full',", '.pinned-marks i {'],
      html: ['class="pinned-marks"', "mark.style.setProperty('--full',", '.pinned-marks i {'],
    },
  ],
  keys: [{ press: 'Arrow, Page and Space keys', does: 'Scroll as they always do, and the picture follows' }],
  calm: 'With reduced motion on, the picture still answers to the scroll, since you move it yourself, but without any easing. Steps change without sliding.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its scroll listener.',
  mustNotBreak: [
    'Scrolling is never taken over. Speed and direction stay with the reader.',
    'All steps are in the page as an ordered list and are read in full by screen readers.',
    'It works forward and back, and from any place the page is opened at.',
    'It finds the element that scrolls by itself, whether that is the window or a box.',
    'The parent sets container-type: size, or the stage has no height to measure.',
  ],
  related: ['opening-mask', 'exploded-view', 'shared-element'],
};
