import { useState } from 'react';
import { CommandPalette } from './react.tsx';

const orders = ['Open the window', 'Close the window', 'Open the other window', 'Put the kettle on', 'Ask Piet', 'Do not ask Piet', 'Find the key', 'Lose the key', 'Feed the dog', 'Feed the dog again', 'Tell Milo to come down', 'Go to bed'];
const results: Record<string, string> = { 'Ask Piet': 'Piet has started to answer.', 'Lose the key': 'Done. Do not ask where.', 'Feed the dog again': 'He says nobody has fed him today.', 'Go to bed': 'It is ten past two. In the afternoon.', 'Tell Milo to come down': 'Milo says no.' };
const reply = (order: string) => results[order] ?? `${order}. Done.`;

const css = `
.hall-desk { display: grid; justify-items: center; gap: 24px; width: min(520px, 90vw); text-align: center; }
.hall-desk p { margin: 0; min-height: 2.2em; font-size: clamp(28px, 6vw, 46px); font-weight: 640; font-stretch: 82%; letter-spacing: -0.045em; line-height: 1.05; }
`;

export function Demo(props: object) {
  const [said, setSaid] = useState('It is raining, and there is nothing to do.');
  return (
    <div className="hall-desk">
      <style>{css}</style>
      <p role="status">{said}</p>
      <CommandPalette label="What shall we do?" {...props} commands={orders} onRun={(order) => setSaid(reply(order))}>Do something</CommandPalette>
    </div>
  );
}
