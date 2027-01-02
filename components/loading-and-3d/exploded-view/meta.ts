import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'exploded-view',
  name: 'Exploded view',
  exported: 'ExplodedView',
  group: 'Loading and 3D',
  sentence: 'Pull a thing apart along its axis and every piece gets its name. Push it together and it works again.',
  how: 'Each part knows its own length, so the component can lay all of them out in a row with the same gap between them. The outer parts leave first and the inner ones follow, as they would in your hands. Names are ordinary text, placed by the same arithmetic that places the parts on the screen. There is no 3D library in it.',
  behaviours: ['comes apart in order', 'scrubs both ways', 'labels follow in 3D', 'turns as it opens'],
  inputs: ['drag', 'pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { ExplodedView, type Maker } from '@/components/exploded-view';

function pen(make: Maker) {
  const steel = { colour: '#dfe2e5', shine: 0.9, smooth: true };
  make.part();
  make.turned([[0.1, 1], [0.1, 2], [0, 2]], 48, steel);
  make.part();
  make.turned([[0, -1], [0.1, -0.8], [0.1, 1]], 48, steel);
}

<div style={{ height: 480 }}>
  <ExplodedView label="Take the pen apart" model={pen} parts={[['Cap', ''], ['Barrel', '']]} />
</div>`,
  props: [
    { name: 'label', type: 'string', does: 'Names the slider. Required.' },
    { name: 'model', type: '(make: Maker) => void', does: 'Builds the thing. Call make.part() before each part, from the top down. Define it outside your component. Required.' },
    { name: 'parts', type: '[name: string, text: string][]', does: 'What each part is called, in the same order, with a few words for screen readers. Required.' },
    { name: 'start', type: 'number', standard: '0', does: 'How far apart it is at first, from 0 to 100.' },
    { name: 'gap', type: 'number', standard: '0.2', does: 'Space between two parts when it is open.' },
    { name: 'order', type: 'number', standard: '0.55', does: 'How long the inner parts wait for the outer ones. 0 moves all at once.' },
    { name: 'spin', type: 'number', standard: '75', does: 'How far it turns about its axis as it opens, in degrees.' },
    { name: 'stiffness', type: 'number', standard: '90', does: 'How closely the parts follow the slider.' },
    { name: 'damping', type: 'number', standard: '19', does: 'How soon they settle.' },
  ],
  options: [
    { prop: 'gap', name: 'Gap', react: 'gap = ', html: 'const gap = ', min: 0.02, max: 0.7, step: 0.02 },
    { prop: 'order', name: 'Order', react: 'order = ', html: 'const order = ', min: 0.02, max: 2, step: 0.02 },
    { prop: 'spin', name: 'Spin', react: 'spin = ', html: 'const spin = ', min: 5, max: 360, step: 5, unit: '°' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 10, max: 400, step: 5 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 50, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.exploded-names li',
  parts: [
    {
      name: 'Slider',
      selector: '.exploded-pull',
      react: ['className="exploded-pull"', 'goal = Math.min(1, Math.max(0, percent / 100));', '.exploded-pull {'],
      html: ['class="exploded-pull"', 'goal = Math.min(1, Math.max(0, percent / 100));', '.exploded-pull {'],
    },
    {
      name: 'Parts',
      selector: '.exploded canvas',
      react: ['<canvas aria-hidden="true" />', 'return to * ease(apart * (1 + order) - wait);'],
      html: ['<canvas aria-hidden="true"></canvas>', 'return to * ease(apart * (1 + order) - wait);'],
    },
    {
      name: 'Names',
      selector: '.exploded-names',
      react: ['<ol className="exploded-names">', 'name.style.transform =', '.exploded-names li {'],
      html: ['<ol class="exploded-names">', 'name.style.transform =', '.exploded-names li {'],
    },
  ],
  keys: [
    { press: 'Arrow keys', does: 'Pull it apart or push it together a little' },
    { press: 'Home and End', does: 'Put it together, or take it apart in full' },
  ],
  calm: 'With reduced motion on, the parts are where the slider says, at once.',
  cleanUp: 'On unmount it cancels its animation frame, disconnects its ResizeObserver and removes its listeners.',
  mustNotBreak: [
    'The control is a native range input. Dragging the thing itself does the same.',
    'The list of parts is real text and is read in full, open or closed.',
    'In a tall, narrow space it stands upright, with the names beside it.',
    'No part ever passes through its neighbour when it is fully open.',
    'The shape comes from code. There is no file to load.',
  ],
  related: ['turntable', 'pinned-story', 'dial'],
};
