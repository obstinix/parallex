import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'speed-dependent-skew',
  name: 'Speed-dependent skew',
  exported: 'SpeedDependentSkew',
  group: 'Scroll',
  sentence: 'Six lines of washing, and your scrolling is the wind. A sock flies up at once, a wet sheet needs a while.',
  how: 'Every piece you mark with data-weight is skewed by the speed of the scroll, and pulled there by a spring of its own. The weight decides how soon it starts, how far it goes and how long it swings. However fast you scroll, the angle only comes close to its limit and never passes it, so text stays readable.',
  behaviours: ['driven by scroll speed', 'skews', 'each at its own pace', 'swings to rest'],
  inputs: ['scroll', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SpeedDependentSkew } from '@/components/speed-dependent-skew';

<SpeedDependentSkew>
  <img data-weight="0.6" src="/sock.webp" alt="A sock" />
  <img data-weight="2" src="/sheet.webp" alt="A sheet" />
</SpeedDependentSkew>`,
  props: [
    { name: 'children', type: 'ReactNode', does: 'Your content. Anything with data-weight moves. 0.5 is a sock, 2 is a wet sheet. Required.' },
    { name: 'wind', type: 'number', standard: '0.018', does: 'Degrees for each pixel per second you scroll.' },
    { name: 'most', type: 'number', standard: '24', does: 'Largest angle, in degrees.' },
    { name: 'stiffness', type: 'number', standard: '68', does: 'How hard a piece is pulled to its angle.' },
    { name: 'damping', type: 'number', standard: '5', does: 'How soon it stops swinging.' },
  ],
  options: [
    { prop: 'wind', name: 'Wind', react: 'wind = ', html: 'const wind = ', min: 0.002, max: 0.08, step: 0.002 },
    { prop: 'most', name: 'Largest angle', react: 'most = ', html: 'const most = ', min: 4, max: 45, step: 1, unit: '°' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 10, max: 400, step: 2 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 40, step: 0.5 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.rope:nth-of-type(2) .rope-thing:nth-of-type(2)',
  parts: [
    {
      name: 'Washing',
      selector: '.rope-thing',
      react: ["root.querySelectorAll<HTMLElement>('[data-weight]')", 'thing.element.style.transform =', '.windy [data-weight] {'],
      html: ["root.querySelectorAll('[data-weight]')", 'thing.element.style.transform =', '.windy [data-weight] {'],
    },
    {
      name: 'Yard',
      selector: '.windy',
      react: ['<div ref={root} className="windy">', 'pace += ((next - place) / seconds - pace)'],
      html: ['<div class="windy">', 'pace += ((next - place) / seconds - pace)'],
    },
  ],
  keys: [{ press: 'Arrow, Page and Space keys', does: 'Scroll as they always do, and the wind rises' }],
  calm: 'With reduced motion on there is no wind. Everything hangs straight.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its IntersectionObserver and removes its scroll listener.',
  mustNotBreak: [
    'Scrolling is never taken over. It only listens.',
    'When you stop, everything comes to rest and no frame is asked for.',
    'Only what is on the screen is drawn. What is further away keeps swinging on paper, so it fits when it arrives.',
    'Text stays text. It can be selected and read out.',
    'Nothing outside the marked pieces moves.',
  ],
  related: ['leaning-ticker', 'trail-with-mass', 'pinned-story'],
};
