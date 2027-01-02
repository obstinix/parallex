import type { Meta } from '../../meta.ts';

export const meta: Meta = {
  id: 'toast-stack',
  name: 'Toast stack',
  exported: 'ToastStack',
  group: 'Overlays',
  sentence: 'Messages that pop up like toast, because that is what they are. Older ones wait behind, and come out when you point at them.',
  how: 'Each slice starts below the slot with a push upwards, and a spring catches it. In the pile only the last one can be read, the others show their crust. Point at it or tab into it, and they spread out and the clock stops. They leave one by one, or you throw them out to the side.',
  behaviours: ['pops up', 'stacks and spreads', 'waits while you read', 'throw it out'],
  inputs: ['pointer', 'drag', 'keyboard'],
  dependencies: [],
  demo: {},
  usage: `import { ToastStack } from '@/components/toast-stack';

const [toasts, setToasts] = useState<{ id: string; text: string }[]>([]);
const say = (text: string) => setToasts((all) => [...all, { id: crypto.randomUUID(), text }]);

<div style={{ position: 'fixed', right: 24, bottom: 24, width: 340 }}>
  <ToastStack toasts={toasts} onGone={(id) => setToasts((all) => all.filter((toast) => toast.id !== id))} />
</div>`,
  props: [
    { name: 'toasts', type: '{ id: string; text: string }[]', does: 'The messages, newest last. Add one and it pops up. Required.' },
    { name: 'onGone', type: '(id: string) => void', does: 'Runs when a message has left. Take it out of the list. Required.' },
    { name: 'label', type: 'string', does: 'Names the list for screen readers.' },
    { name: 'time', type: 'number', standard: '6', does: 'Seconds a message stays, not counting the time you look at it.' },
    { name: 'most', type: 'number', standard: '3', does: 'How many are visible in the pile.' },
    { name: 'peek', type: 'number', standard: '15', does: 'How much of an older one looks out, in pixels.' },
    { name: 'stiffness', type: 'number', standard: '210', does: 'How hard they are pulled to their place.' },
    { name: 'damping', type: 'number', standard: '19', does: 'How soon they settle.' },
  ],
  options: [
    { prop: 'time', name: 'Stays', react: 'time = ', html: 'const time = ', min: 3, max: 30, step: 1, unit: 's' },
    { prop: 'most', name: 'In the pile', react: 'most = ', html: 'const most = ', min: 3, max: 8, step: 1 },
    { prop: 'peek', name: 'Peek', react: 'peek = ', html: 'const peek = ', min: 4, max: 50, step: 1, unit: 'px' },
    { prop: 'stiffness', name: 'Stiffness', react: 'stiffness = ', html: 'const stiffness = ', min: 30, max: 700, step: 10 },
    { prop: 'damping', name: 'Damping', react: 'damping = ', html: 'const damping = ', min: 4, max: 60, step: 1 },
  ],
  spring: { stiffness: 'stiffness', damping: 'damping' },
  traced: '.toast:last-child',
  parts: [
    {
      name: 'Toast',
      selector: '.toast',
      react: ['className="toast"', 'const aim = open ?', '.toast {'],
      html: ['class="toast"', 'const aim = open ?', '.toast {'],
    },
  ],
  keys: [
    { press: 'Tab', does: 'Goes into the pile, which opens and waits' },
    { press: 'Enter or Space', does: 'Dismisses the message you are on, and goes on to the next' },
  ],
  calm: 'With reduced motion on, messages are there and gone without moving.',
  cleanUp: 'On unmount it cancels its animation frame and its timer and removes its listeners.',
  mustNotBreak: [
    'New messages are announced politely. They never take the focus.',
    'While you point at them or are in them with the keyboard, none disappears.',
    'Every message can be dismissed without dragging.',
    'Between two messages no frame is drawn. It sleeps until the next one is due.',
    'Nothing that matters may only be said here.',
  ],
  related: ['stack', 'swipe-to-act', 'status-button'],
};
