import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'zoom-into-detail',
  name: 'Zoom into detail',
  exported: 'ZoomIntoDetail',
  group: 'Gallery',
  sentence: 'One drawing with something to find at every depth. It flies from detail to detail, and you can also steer it yourself.',
  how: 'Zooming changes the viewBox of the drawing and not its scale, so lines are redrawn sharp at any depth. A flight between two details first rises and then dives, along the path that makes the picture seem to move at one steady speed. That path was worked out by van Wijk and Nuij in 2003.',
  behaviours: ['zoom and pan', 'flies between places', 'pinch', 'sharp at any size', 'follows the pointer'],
  inputs: ['pointer', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { ZoomIntoDetail } from '@/components/zoom-into-detail';

<ZoomIntoDetail
  label="The movement of a pocket watch"
  width={900}
  height={560}
  spots={[
    { name: 'Balance', x: 420, y: 400, width: 130 },
    { name: 'What the repairer scratched', x: 568, y: 461.5, width: 36 },
  ]}
>
  <WatchDrawing />
</ZoomIntoDetail>`,
  props: [
    { name: 'label', type: 'string', does: 'Says what the drawing shows, for screen readers. Required.' },
    { name: 'width', type: 'number', does: 'Width of the drawing in its own units. Required.' },
    { name: 'height', type: 'number', does: 'Height of the drawing in its own units. Required.' },
    { name: 'spots', type: '{ name: string; x: number; y: number; width: number }[]', does: 'Details to fly to: the middle of each, and how wide a piece of the drawing to show. Required.' },
    { name: 'children', type: 'ReactNode', does: 'SVG elements that make up the drawing. Required.' },
    { name: 'nearest', type: 'number', standard: '26', does: 'The deepest zoom.' },
    { name: 'speed', type: 'number', standard: '1.15', does: 'How fast it flies.' },
    { name: 'arc', type: 'number', standard: '1.35', does: 'How high a flight rises. Larger numbers stay lower and go straighter.' },
  ],
  options: [
    { prop: 'nearest', name: 'Nearest', react: 'nearest = ', html: 'const nearest = ', min: 3, max: 60, step: 1, unit: 'x' },
    { prop: 'speed', name: 'Speed', react: 'speed = ', html: 'const speed = ', min: 0.3, max: 4, step: 0.05 },
    { prop: 'arc', name: 'Arc', react: 'arc = ', html: 'const arc = ', min: 0.6, max: 2.4, step: 0.05 },
  ],
  traced: '.zoom-view svg circle:last-of-type',
  parts: [
    {
      name: 'Drawing',
      selector: '.zoom-view',
      react: ['className="zoom-view"', "picture.setAttribute('viewBox',", 'w: (from.w * Math.cosh(a)) / Math.cosh(arc * s + a),', '.zoom-view {'],
      html: ['<div class="zoom-view"', "picture.setAttribute('viewBox',", 'w: (from.w * Math.cosh(a)) / Math.cosh(arc * s + a),', '.zoom-view {'],
    },
    {
      name: 'Details',
      selector: '.zoom-spots',
      react: ['<figcaption className="zoom-spots">', 'onClick={() => go(index)}', '.zoom-spots {'],
      html: ['<figcaption class="zoom-spots">', 'lens.fly(', '.zoom-spots {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Goes to the drawing, then to each detail' },
    { press: 'Plus and minus', does: 'Zoom in and out' },
    { press: 'Arrow keys', does: 'Move across the drawing when it is zoomed in' },
    { press: 'Escape', does: 'Shows all of it again' },
  ],
  calm: 'With reduced motion on, it cuts straight to each detail, and zooming happens in steps.',
  cleanUp: 'On unmount it cancels its animation frame and removes every listener with one abort signal.',
  mustNotBreak: [
    'A plain scroll over the drawing still scrolls the page. It zooms only with Ctrl or Cmd held, by pinch, by double click or by key.',
    'Zooming keeps the point under the pointer where it is.',
    'Every detail has a button with its name, so nobody has to find it by panning.',
    'A flight can be interrupted by a drag, a key or another button.',
    'The drawing never moves past its own edge.',
  ],
  related: ['endless-grid', 'sphere', 'exploded-view'],
};
