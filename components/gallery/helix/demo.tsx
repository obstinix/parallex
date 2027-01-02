import { Helix } from './react.tsx';

const dye = { r: 'var(--bronze, #9a4f2b)', b: 'var(--peacock, #1d4e9e)', y: 'var(--straw, #c9973a)', w: '#eef0f2', k: '#14171c' };
type Dye = keyof typeof dye;
const piece = (colour: Dye, path: string) => `<path d="${path}" fill="${dye[colour]}"/>`;
const all = (colour: Dye) => piece(colour, 'M0 0H100V80H0Z');
const upright = (colours: string) => [...colours].map((each, i) => piece(each as Dye, `M${(100 / colours.length) * i} 0h${100 / colours.length + 0.5}v80h-${100 / colours.length + 0.5}Z`)).join('');
const level = (colours: string) => [...colours].map((each, i) => piece(each as Dye, `M0 ${(80 / colours.length) * i}h100v${80 / colours.length + 0.5}H0Z`)).join('');
const tail = (body: string) => `<g style="clip-path: polygon(0 0, 100% 0, 78% 50%, 100% 100%, 0 100%)">${body}</g>`;
const saltire = 'M0 0H16L50 27 84 0H100V13L66 40 100 67V80H84L50 53 16 80H0V67L34 40 0 13Z';
const plus = 'M40 0H60V31H100V49H60V80H40V49H0V31H40Z';

const signals: [string, string, string][] = [
  ['Alfa', 'I have a diver down. Keep clear, and go slowly.', tail(upright('wb'))],
  ['Bravo', 'I am carrying dangerous goods.', tail(all('r'))],
  ['Charlie', 'Yes.', level('bwrwb')],
  ['Delta', 'Keep clear of me. I can hardly steer.', piece('y', 'M0 0H100V80H0Z') + piece('b', 'M0 16H100V64H0Z')],
  ['Echo', 'I am turning to starboard.', level('br')],
  ['Foxtrot', 'I am disabled. Talk to me.', all('w') + piece('r', 'M50 0L100 40 50 80 0 40Z')],
  ['Golf', 'I need a pilot.', upright('ybybyb')],
  ['Hotel', 'I have a pilot on board.', upright('wr')],
  ['India', 'I am turning to port.', all('y') + `<circle cx="50" cy="40" r="20" fill="${dye.k}"/>`],
  ['Juliett', 'I am on fire, with dangerous goods. Keep clear.', level('bwb')],
  ['Kilo', 'I wish to talk to you.', upright('yb')],
  ['Lima', 'Stop your vessel at once.', all('y') + piece('k', 'M50 0H100V40H50ZM0 40H50V80H0Z')],
  ['Mike', 'My vessel is stopped.', all('b') + piece('w', saltire)],
  ['November', 'No.', all('w') + piece('b', Array.from({ length: 16 }, (_, i) => ((i + Math.floor(i / 4)) % 2 ? '' : `M${(i % 4) * 25} ${Math.floor(i / 4) * 20}h25v20h-25Z`)).join(''))],
  ['Oscar', 'Man overboard.', all('y') + piece('r', 'M0 0H100V80Z')],
  ['Papa', 'Everybody back on board. We are leaving.', all('b') + piece('w', 'M33 26H67V54H33Z')],
  ['Quebec', 'We are all healthy. May we come in?', all('y')],
  ['Romeo', 'On its own it says nothing at all.', all('r') + piece('y', plus)],
  ['Sierra', 'My engines are going astern.', all('w') + piece('b', 'M33 26H67V54H33Z')],
  ['Tango', 'Keep clear. We are two boats with one net.', upright('rwb')],
  ['Uniform', 'You are heading into danger.', all('r') + piece('w', 'M50 0H100V40H50ZM0 40H50V80H0Z')],
  ['Victor', 'I need help.', all('w') + piece('r', saltire)],
  ['Whiskey', 'I need a doctor.', all('b') + piece('w', 'M17 14H83V66H17Z') + piece('r', 'M34 28H66V52H34Z')],
  ['X-ray', 'Stop what you are doing and watch for my signals.', all('w') + piece('b', plus)],
  ['Yankee', 'My anchor is dragging.', all('y') + piece('r', Array.from({ length: 5 }, (_, i) => `M${i * 40 - 60} 80h20l60 -80h-20Z`).join(''))],
  ['Zulu', 'I need a tug.', piece('y', 'M0 0H100L50 40Z') + piece('k', 'M0 0L50 40 0 80Z') + piece('b', 'M100 0L50 40 100 80Z') + piece('r', 'M0 80L50 40 100 80Z')],
];

const items = signals.map(([name, text, drawing]) => ({
  name,
  text,
  picture: <svg viewBox="0 0 100 80" aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawing }} />,
}));

export const Demo = (props: object) => (
  <div style={{ width: '100%', height: '100vh' }}>
    <Helix label="Signal flags. Turn the mast" {...props} items={items} />
  </div>
);
