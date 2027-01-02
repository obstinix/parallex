import { useState } from 'react';
import { JackInTheBox } from './react.tsx';

const css = `
.warned { display: grid; justify-items: center; width: min(430px, 94vw); font-size: 18px; }
.warned p { min-height: 1.5em; margin: -14px 0 0; text-align: center; }
`;

const news: readonly (readonly [title: string, detail: string, after: string])[] = [
  ['Hello.', 'You wound it.', 'It said do not.'],
  ['Meeting, 3 pm.', 'It is 3.10 pm.', 'Push it back down. They will wait.'],
  ['Your parcel.', 'It is another box.', 'Do not wind that one either.'],
  ['Battery 1%.', 'You were told.', 'Push faster.'],
  ['Mum rang.', 'Twice.', 'You can close the lid, but she will ring again.'],
];

export function Demo(props: object) {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [title, detail, after] = news[at % news.length]!;
  return (
    <div className="warned">
      <style>{css}</style>
      <JackInTheBox
        title={title}
        detail={detail}
        {...props}
        onOpen={() => setOpen(true)}
        onClose={() => {
          setOpen(false);
          setAt((now) => now + 1);
        }}
      />
      <p>{open ? after : at ? 'You are going to wind it again.' : 'It says so on the box.'}</p>
    </div>
  );
}
