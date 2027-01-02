import { Accordion } from './react.tsx';

const questions: [string, string][] = [
  ['How loud is it?', 'You can hear it from the road. From the road you can hear it very well.'],
  ['Can it be played quietly?', 'Yes. Leave it in the case, and close the door.'],
  ['How long does it take to learn?', 'Two years. Your neighbours will tell you it felt longer.'],
  ['Why are you selling it?', 'We have neighbours.'],
];

const css = `
.squeezebox { width: min(600px, 92vw); }
.squeezebox p { margin: 0; padding: 30px 44px 34px; color: #fff; font-size: clamp(20px, 3.4vw, 26px); font-weight: 560; line-height: 1.25; }
`;

export const Demo = (props: object) => (
  <div className="squeezebox">
    <style>{css}</style>
    <Accordion {...props} sections={questions.map(([title, answer]) => ({ title, body: <p>{answer}</p> }))} />
  </div>
);
