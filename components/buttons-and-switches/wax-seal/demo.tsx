import { useState } from 'react';
import { WaxSeal } from './react.tsx';

const css = `
.letterbox { display: grid; justify-items: center; width: min(440px, 94vw); font-size: 18px; }
.letterbox p { min-height: 1.5em; margin: 8px 0 0; text-align: center; }
`;

const posted = [
  'Sealed. She will know it is from you.',
  'Another one. Nobody seals a gas bill.',
  'Your handwriting is getting worse.',
  'That one was not even folded.',
  'The postman has asked you to stop.',
];

const half = 'Half a seal. The postman will read it.';

export function Demo(props: object) {
  const [said, setSaid] = useState({ whole: 0, text: 'It is only a letter.' });
  return (
    <div className="letterbox">
      <style>{css}</style>
      <WaxSeal
        label="Hold to seal it"
        {...props}
        onSeal={(whole) => setSaid((now) => (whole ? { whole: now.whole + 1, text: posted[Math.min(now.whole, posted.length - 1)]! } : { ...now, text: half }))}
      />
      <p role="status">{said.text}</p>
    </div>
  );
}
