import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'thumbnail-scrubber',
  name: 'Thumbnail scrubber',
  exported: 'ThumbnailScrubber',
  group: 'Carousel and ticker',
  sentence: 'One day at the harbour, in sixteen small pictures. Drag along them, and the large one runs through the hours.',
  how: 'The thumbnails near the mark get more room and the others share what is left. The sides are measured separately, so the picture under your finger is always the right one and the mark never leaves it. The large picture is not one of the small ones. It gets a number from 0 to 1 and can show every minute between.',
  behaviours: ['drag to scrub', 'thumbnails swell', 'continuous', 'follows with a spring'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { ThumbnailScrubber } from '@/components/thumbnail-scrubber';

<ThumbnailScrubber
  label="Position in the film"
  thumbs={stills.map((still) => <img key={still} src={still} alt="" />)}
  onScrub={(share) => (video.current!.currentTime = share * video.current!.duration)}
>
  <video ref={video} src="/harbour.mp4" muted playsInline />
</ThumbnailScrubber>`,
  props: [
    { name: 'label', type: 'string', does: 'Says what you move through. Required.' },
    { name: 'children', type: 'ReactNode', does: 'The large picture. Required.' },
    { name: 'thumbs', type: 'ReactNode[]', does: 'The small ones, evenly spaced. Twelve to twenty work well. Required.' },
    { name: 'onScrub', type: '(share: number) => void', does: 'Runs on every frame that moves, from 0 to 1. Draw the large picture here. Required.' },
    { name: 'say', type: '(share: number) => string', does: 'Turns a place into words for screen readers, such as a time.' },
    { name: 'start', type: 'number', standard: '0.3', does: 'Where it starts, from 0 to 1.' },
    { name: 'bulge', type: 'number', standard: '2.6', does: 'How much wider the thumbnail under your finger gets.' },
    { name: 'reach', type: 'number', standard: '0.1', does: 'How many neighbours swell with it, as a share of the strip.' },
    { name: 'stiffness', type: 'number', standard: '240', does: 'How closely the picture follows your hand.' },
    { name: 'damping', type: 'number', standard: '28', does: 'How soon it settles.' },
  ],
  options: [
    { prop: 'bulge', name: 'Bulge', react: 'bulge = ', html: 'const bulge = ', min: 0.1, max: 9, step: 0.1 },
    { prop: 'reach', name: 'Reach', react: 'reach = ', html: 'const reach = ', min: 0.02, max: 0.5, step: 0.01 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 900, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 70, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.scrub-mark',
  parts: [
    {
      name: 'Strip',
      selector: '.scrub-strip',
      react: ['className="scrub-strip"', 'const weight = (share: number) =>', '.scrub-strip {'],
      html: ['class="scrub-strip"', 'const weight = (share) =>', '.scrub-strip {'],
    },
    {
      name: 'Mark',
      selector: '.scrub-mark',
      react: ['<i className="scrub-mark" />', 'mark.style.transform =', '.scrub-mark {'],
      html: ['<i class="scrub-mark"></i>', 'mark.style.transform =', '.scrub-mark {'],
    },
    {
      name: 'Picture',
      selector: '.scrub-picture',
      react: ['<div className="scrub-picture">{children}</div>', 'scrub(Math.min(1, Math.max(0, place)));'],
      html: ['<div class="scrub-picture">', 'scrub(Math.min(1, Math.max(0, place)));'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Go a quarter of a thumbnail on or back' },
    { press: 'Page up and Page down', does: 'Go one thumbnail' },
    { press: 'Home and End', does: 'Go to the beginning or the end' },
  ],
  calm: 'With reduced motion on, the picture is at your finger at once and thumbnails swell without a spring.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The mark is exactly under your finger, however much the strip swells.',
    'The value is read out in words that mean something, here as a time.',
    'On a touch screen a finger moving up or down still scrolls the page.',
    'A tap goes there. Dragging is not needed.',
    'The large picture never waits for a thumbnail.',
  ],
  related: ['coupled-carousel', 'pinned-story', 'dial'],
};
