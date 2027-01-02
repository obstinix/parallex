import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'dialog-from-trigger',
  name: 'Dialog from its trigger',
  exported: 'DialogFromTrigger',
  group: 'Overlays',
  sentence: 'The button you press becomes the dialog, and the dialog goes back into the button.',
  how: 'The dialog starts with the exact place, size, corners and colour of the button, which steps aside for it. A spring carries all of them over together, on a path that bends a little. The place of the button is read again in every frame, so the way back is right even if the page has moved.',
  behaviours: ['grows from the button', 'goes back to it', 'can be caught midway', 'modal'],
  inputs: ['pointer', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { DialogFromTrigger } from '@/components/dialog-from-trigger';

<DialogFromTrigger
  trigger="Delete"
  title="Delete the only copy?"
  onClose={(answer) => answer === 'delete' && remove()}
>
  <p>The bin keeps it for seven days.</p>
  <button value="" autoFocus>Keep it</button>
  <button value="delete">Delete</button>
</DialogFromTrigger>`,
  props: [
    { name: 'trigger', type: 'ReactNode', does: 'What is on the button. Required.' },
    { name: 'title', type: 'string', does: 'The heading, which also names the dialog. Required.' },
    { name: 'children', type: 'ReactNode', does: 'The content. It lies in a form, so any button in it closes the dialog. Required.' },
    { name: 'onClose', type: '(answer: string, data: FormData) => void', does: 'Runs when it is back in the button, with the value of the button pressed and the fields of the form.' },
    { name: 'className', type: 'string', does: 'Goes on the button. Its colour and corners are where the dialog starts from.' },
    { name: 'width', type: 'number', standard: '400', does: 'Width of the dialog, in pixels. Never wider than the window.' },
    { name: 'radius', type: 'number', standard: '24', does: 'Corner radius of the open dialog.' },
    { name: 'stiffness', type: 'number', standard: '270', does: 'How hard it is pulled open or shut.' },
    { name: 'damping', type: 'number', standard: '29', does: 'How soon it settles.' },
  ],
  options: [
    { prop: 'width', name: 'Width', react: 'width = ', html: 'const width = ', min: 260, max: 720, step: 10, unit: 'px' },
    { prop: 'radius', name: 'Radius', react: 'radius = ', html: 'const radius = ', min: 3, max: 60, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 900, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 70, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.grown[open] .grown-surface',
  parts: [
    {
      name: 'Button',
      selector: '.grown-trigger',
      react: ['<button ref={button} type="button"', "trigger.style.visibility = 'hidden';", '.grown-trigger {'],
      html: ['<button type="button" class="grown-trigger rename"', "trigger.style.visibility = 'hidden';", '.grown-trigger {'],
    },
    {
      name: 'Surface',
      selector: '.grown[open] .grown-surface',
      react: ['<div className="grown-surface">', 'const bend = share + Math.sin(part * Math.PI) * 0.12;', '.grown-surface {'],
      html: ['<div class="grown-surface">', 'const bend = share + Math.sin(part * Math.PI) * 0.12;', '.grown-surface {'],
    },
    {
      name: 'Shade',
      selector: '.grown[open] .grown-shade',
      react: ['<div className="grown-shade" />', '.grown-shade {'],
      html: ['<div class="grown-shade"></div>', '.grown-shade {'],
    },
  ],
  keys: [
    { press: 'Space or Enter', does: 'Opens the dialog' },
    { press: 'Tab', does: 'Stays inside the dialog while it is open' },
    { press: 'Escape', does: 'Sends it back into the button' },
  ],
  calm: 'With reduced motion on, the dialog is simply there, and then it is not.',
  cleanUp: 'On unmount it cancels its animation frame, closes the dialog, brings the button back and removes its listeners.',
  mustNotBreak: [
    'It is a native modal dialog. The page behind it cannot be reached.',
    'The focus goes into the dialog, and back to the button when it has closed.',
    'A press outside closes it. A press on the dialog while it leaves brings it back.',
    'The content is laid out at its final width from the start and never reflows.',
    'In a dialog that destroys something, the safe answer has the focus.',
  ],
  related: ['sheet-with-stops', 'expanding-card', 'shared-element'],
};
