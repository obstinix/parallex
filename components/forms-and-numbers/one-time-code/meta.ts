import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'one-time-code',
  name: 'One-time code',
  exported: 'OneTimeCode',
  group: 'Forms and numbers',
  sentence: 'A padlock with four drums. Type the code and they turn to it, and only if it is right does the lock open.',
  how: 'Under the drums lies one ordinary text field. So a phone can fill in the code from a message, pasting works, and so does deleting. Each drum is a ring of eleven faces, ten digits and a blank, and a spring turns it to whatever the field says. After a wrong code it shakes, and the drums run back.',
  behaviours: ['drums turn', 'checks itself', 'shakes when wrong', 'paste works'],
  inputs: ['keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { OneTimeCode } from '@/components/one-time-code';

<OneTimeCode
  label="Code from the message, six digits"
  length={6}
  onFull={async (code) => (await verify(code)).ok}
/>`,
  props: [
    { name: 'label', type: 'string', does: 'Says which code and how many digits, for screen readers. Required.' },
    { name: 'onFull', type: '(code: string) => boolean | Promise<boolean>', does: 'Runs when the last digit is in. Answer whether it is right. Required.' },
    { name: 'length', type: 'number', standard: '4', does: 'How many digits.' },
    { name: 'stiffness', type: 'number', standard: '190', does: 'How quickly a drum turns.' },
    { name: 'damping', type: 'number', standard: '20', does: 'How soon it stands.' },
    { name: 'shake', type: 'number', standard: '9', does: 'How hard it shakes its head.' },
  ],
  options: [
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 20, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 3, max: 60, step: 1 },
    { prop: 'shake', name: 'Shake', react: 'shake = ', html: 'const shake = ', min: 0.5, max: 30, step: 0.5 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.code',
  parts: [
    {
      name: 'Drums',
      selector: '.code',
      react: ['<div className="code-drums" aria-hidden="true">', 'wheel.style.transform = `rotateX(', '.code-drum {'],
      html: ['<div class="code-drums" aria-hidden="true">', 'wheel.style.transform = `rotateX(', '.code-drum {'],
    },
  ],
  keys: [
    { press: 'Digits', does: 'Fill in the next drum. Everything else is ignored' },
    { press: 'Backspace', does: 'Takes the last one back' },
    { press: 'Control or Command and V', does: 'Fills in the whole code, also with spaces or dashes in it' },
  ],
  calm: 'With reduced motion on, digits are there at once and nothing shakes.',
  cleanUp: 'On unmount it cancels its animation frame and its timer, removes its listeners and ignores an answer that comes later.',
  mustNotBreak: [
    'It is one field, and screen readers and password managers see it as one.',
    'The number keys open on a phone, and it offers the code from the message.',
    'A wrong code is announced as invalid and can be typed again at once.',
    'Typing faster than the drums turn loses nothing.',
    'Colour is not the only sign that it was wrong.',
  ],
  related: ['rolling-number', 'vertical-wheel', 'password-strength'],
};
