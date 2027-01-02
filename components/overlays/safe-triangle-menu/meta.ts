import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'safe-triangle-menu',
  name: 'Menu with a safe triangle',
  exported: 'SafeTriangleMenu',
  group: 'Overlays',
  sentence: 'Go straight for the second menu, across the other rows, and it stays open. The pale triangle shows why.',
  how: 'From your pointer a triangle reaches to the near edge of the open submenu. As long as you move inside it, you are on your way there, and the rows underneath keep quiet. Leave it or stop, and the row you are on takes over. The triangle is drawn here so that you can see it. Set reveal low and it is gone.',
  behaviours: ['forgives a diagonal', 'changes at once elsewhere', 'finds room', 'full keyboard'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { SafeTriangleMenu } from '@/components/safe-triangle-menu';

<SafeTriangleMenu
  reveal={0.01}
  items={[{ name: 'Rain', items: ['Light', 'Steady'] }, { name: 'Same as yesterday' }]}
  onPick={(path) => order(path)}
>
  Order weather
</SafeTriangleMenu>`,
  props: [
    { name: 'children', type: 'string', does: 'The label of the button. Required.' },
    { name: 'items', type: '{ name: string; items?: string[] }[]', does: 'The rows, and what opens beside them. Required.' },
    { name: 'onPick', type: '(path: string[]) => void', does: "Runs with what was chosen, as in ['Rain', 'Light']. Required." },
    { name: 'patience', type: 'number', standard: '320', does: 'How long you may stand still in the triangle, in milliseconds.' },
    { name: 'reveal', type: 'number', standard: '0.16', does: 'How visible the triangle is. Below 0.02 it is not drawn.' },
    { name: 'stiffness', type: 'number', standard: '420', does: 'How quickly a menu opens.' },
    { name: 'damping', type: 'number', standard: '30', does: 'How soon it stands still.' },
  ],
  options: [
    { prop: 'patience', name: 'Patience', react: 'patience = ', html: 'const patience = ', min: 50, max: 1500, step: 10, unit: 'ms' },
    { prop: 'reveal', name: 'Triangle', react: 'reveal = ', html: 'const reveal = ', min: 0.01, max: 0.9, step: 0.01 },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 50, max: 1200, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 5, max: 80, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.weather-row > .weather-menu',
  parts: [
    {
      name: 'Triangle',
      selector: '.weather',
      react: ['<svg className="weather-safe" aria-hidden="true">', 'function safe(x: number, y: number) {', '.weather-safe path {'],
      html: ['<svg class="weather-safe" aria-hidden="true">', 'function safe(x, y) {', '.weather-safe path {'],
    },
    {
      name: 'Menu',
      selector: '.weather-menu',
      react: ['<div className="weather-menu" role="menu" hidden={!open}>', 'function fit(sub: HTMLElement | null) {', '.weather-menu {'],
      html: ['<div class="weather-menu" role="menu" hidden>', 'function fit(sub) {', '.weather-menu {'],
    },
  ],
  keys: [
    { press: 'Enter, Space or Arrow down', does: 'Opens the menu' },
    { press: 'Arrow up and down', does: 'Go from row to row' },
    { press: 'Arrow right and left', does: 'Go into the submenu and out again' },
    { press: 'Letters', does: 'Go to the next row that begins with it' },
    { press: 'Escape', does: 'Closes one level, then the menu' },
  ],
  calm: 'With reduced motion on, menus are open at once. The triangle works the same.',
  cleanUp: 'On unmount it cancels its animation frame and its timer and removes its listeners, the one on the document too.',
  mustNotBreak: [
    'Moving up or down the rows changes the submenu at once.',
    'On a touch screen a press opens a submenu, and there is no triangle.',
    'If there is no room on the right it opens on the left, or under its row on a phone, when you press it.',
    'Focus goes back to the button when the menu closes.',
    'Only the button is in the tab order.',
  ],
  related: ['travelling-tooltip', 'dialog-from-trigger', 'snap-to-target'],
};
