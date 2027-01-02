import { SplitPanes } from './react.tsx';

const letter: [string, string][] = [
  ['Dear neighbours,', 'You at number nine,'],
  ['We were so glad to hear your party on Saturday.', 'We heard your party on Saturday.'],
  ['What a wide taste in music you have!', 'You own one record.'],
  ['We did wonder whether the trombone was live.', 'It was four in the morning.'],
  ['Do let us know before the next one,', 'We will be away. Tell us when.'],
  ['With warm regards, Ines and Piet', 'We have bought a drum kit for Milo.'],
];

const css = `
.letter { width: 100%; height: 100vh; }
.letter .split-pane { background: var(--card); }
.letter .split-pane:nth-of-type(2) { background: var(--foreground); color: var(--card); }
.side { box-sizing: border-box; min-height: 100%; padding: clamp(20px, 6vh, 56px) clamp(12px, 4.5vw, 60px); overflow-wrap: break-word; }
.side h2 { margin: 0 0 clamp(14px, 3.5vh, 30px); font-size: 17px; font-weight: 600; }
.side p { margin: 0 0 0.55em; font-size: clamp(17px, 2.1vw, 30px); font-weight: 560; letter-spacing: -0.02em; line-height: 1.16; hyphens: auto; }
`;

const Side = ({ title, which }: { title: string; which: 0 | 1 }) => (
  <div className="side">
    <h2>{title}</h2>
    {letter.map((line) => (
      <p key={line[which]}>{line[which]}</p>
    ))}
  </div>
);

export const Demo = (props: object) => (
  <div className="letter" lang="en">
    <style>{css}</style>
    <SplitPanes label="Width of the letter" {...props} left={<Side title="The letter" which={0} />} right={<Side title="What it says" which={1} />} />
  </div>
);
