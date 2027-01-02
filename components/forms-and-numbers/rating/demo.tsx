import { useState } from 'react';
import { Rating } from './react.tsx';

const css = `
.soup { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 18px; width: min(460px, 92vw); text-align: center; }
.soup-bowl { width: 190px; height: auto; overflow: visible; }
.soup h3 { margin: 0; font-size: clamp(26px, 7vw, 36px); font-weight: 660; font-stretch: 84%; letter-spacing: -.03em; }
.soup p { min-height: 1.4em; margin: 0; font-size: 20px; font-weight: 560; }
.soup-steam path { stroke: currentColor; stroke-width: 5; stroke-linecap: round; fill: none; opacity: .34; }
`;

const bowl = `<svg class="soup-bowl" viewBox="0 0 190 128" aria-hidden="true"><g class="soup-steam"><path d="M70 40q-10-10 0-20t0-20M96 36q-10-10 0-20t0-18M122 40q-10-10 0-20t0-20"/></g><path fill="#2f6f8f" d="M10 62h170q-2 46-52 60H62Q12 108 10 62Z"/><ellipse cx="95" cy="62" rx="85" ry="13" fill="#24566f"/><ellipse cx="95" cy="64" rx="76" ry="9.5" fill="#d9692c"/><g fill="#f2b84b"><ellipse cx="66" cy="62" rx="8" ry="3"/><ellipse cx="118" cy="67" rx="9" ry="3"/><ellipse cx="96" cy="60" rx="5" ry="2"/></g><path fill="#b7bec6" d="M128 62q34-46 48-56 8-4 8 4-10 18-46 54Z"/></svg>`;

const words = ['Nobody has said anything yet.', 'It was wet.', 'I have had soup.', 'That was soup.', 'I asked for more.', 'I live here now.'];

export function Demo(props: object) {
  const [value, setValue] = useState(0);
  return (
    <div className="soup">
      <style>{css}</style>
      <div dangerouslySetInnerHTML={{ __html: bowl }} style={{ display: 'contents' }} />
      <h3>How was the soup?</h3>
      <Rating label="How was the soup?" {...props} value={value} onValueChange={setValue} />
      <p role="status">{words[value]}</p>
    </div>
  );
}
