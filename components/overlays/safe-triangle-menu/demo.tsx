import { useState } from 'react';
import { SafeTriangleMenu } from './react.tsx';

const forecast: { name: string; items?: string[] }[] = [
  { name: 'Sun', items: ['A little', 'Too much', 'Behind a cloud'] },
  { name: 'Rain', items: ['Light', 'Steady', 'Sideways', 'Only on Piet'] },
  { name: 'Wind', items: ['Enough for washing', 'Enough for hats', 'Enough for sheds'] },
  { name: 'Fog', items: ['Romantic', 'Dangerous'] },
  { name: 'Same as yesterday' },
];
const ordered = (path: string[]) => (path.length > 1 ? `${path[0]}: ${path[1]![0]!.toLowerCase()}${path[1]!.slice(1)}. Allow two days.` : 'Same as yesterday. We can do that at once.');

const css = `
.office { position: relative; width: min(470px, 90vw); height: min(440px, 82vh); }
.office p { margin: 0 0 20px; min-height: 2.5em; font-size: 20px; line-height: 1.25; }
`;

export function Demo(props: object) {
  const [said, setSaid] = useState('What would you like for Sunday?');
  return (
    <div className="office">
      <style>{css}</style>
      <p role="status">{said}</p>
      <SafeTriangleMenu {...props} items={forecast} onPick={(path) => setSaid(ordered(path))}>Order weather</SafeTriangleMenu>
    </div>
  );
}
