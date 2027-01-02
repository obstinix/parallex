import { DepthOfField } from './react.tsx';

const tone = (share: number) => `color-mix(in oklab, var(--foreground, #14171c) ${share}%, var(--background, #dde1e5))`;
const random = (seed: number) => (((Math.sin(seed * 91.7 + 3.1) * 43758.5) % 1) + 1) % 1;

const drops = Array.from({ length: 74 }, (_, i) => {
  const [x, y, r] = [random(i) * 1200, random(i + 200) * 700, 2.5 + random(i + 400) ** 3 * 13];
  const run = random(i + 600) > 0.82 ? `<path d="M${(x - r * 0.4).toFixed(0)} ${y.toFixed(0)}q${(r * 0.2).toFixed(0)} ${(-r * 5).toFixed(0)} ${(-r * 0.3).toFixed(0)} ${(-r * 9).toFixed(0)}h${(r * 0.8).toFixed(0)}q${(-r * 0.2).toFixed(0)} ${(r * 4).toFixed(0)} ${(r * 0.3).toFixed(0)} ${(r * 9).toFixed(0)}Z" fill="${tone(20)}" opacity="0.5"/>` : '';
  return `${run}<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${tone(26)}"/><circle cx="${(x - r * 0.25).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${(r * 0.5).toFixed(1)}" fill="var(--card, #eef0f2)"/>`;
}).join('');

const house = (x: number, wide: number, high: number, lit: number[]) =>
  `<path d="M${x} 560V${560 - high}l${wide / 2} -${wide * 0.34} ${wide / 2} ${wide * 0.34}V560Z" fill="${tone(46)}"/>${Array.from({ length: Math.floor(high / 62) * 2 }, (_, i) => `<rect x="${x + wide * (i % 2 ? 0.58 : 0.2)}" y="${560 - high + 22 + Math.floor(i / 2) * 58}" width="${wide * 0.22}" height="32" fill="${lit.includes(i) ? 'var(--straw, #c9973a)' : tone(32)}"/>`).join('')}`;

const scene = [
  { name: 'The rain on the glass', depth: 1, art: drops },
  {
    name: 'The cat, who is staying in',
    depth: 1.9,
    art: `<path d="M-60 596H1260V760H-60Z" fill="${tone(94)}"/><path d="M262 600c-12-58-2-96 24-122 10-24 6-44 8-66l20 20q16-5 32 0l21-20c3 26 0 44 8 64 32 30 42 74 30 124Z" fill="${tone(94)}"/><path d="M398 590c44 4 62-20 52-52-6-18-26-16-24 0 2 20-8 28-30 26Z" fill="${tone(94)}"/><circle cx="318" cy="452" r="4.5" fill="var(--straw, #c9973a)"/><circle cx="342" cy="452" r="4.5" fill="var(--straw, #c9973a)"/>`,
  },
  {
    name: 'The lamp, on since noon',
    depth: 3.6,
    art: `<path d="M868 640V262q0-44 44-44h26v12h-24q-34 0-34 34V640Z" fill="${tone(72)}"/><path d="M926 214h44l12 34h-68Z" fill="${tone(72)}"/><circle cx="948" cy="262" r="20" fill="var(--straw, #c9973a)"/><path d="M640 640c6-90 0-150-30-190m28 90c20-40 46-52 60-96m-78 40c-16-20-40-22-52-54m70 30c-2-40 14-58 10-100" fill="none" stroke="${tone(70)}" stroke-width="13" stroke-linecap="round"/>`,
  },
  {
    name: 'Somebody is home at 14',
    depth: 7,
    art: `<path d="M-60 556H1260V760H-60Z" fill="${tone(40)}"/>${house(60, 130, 190, [])}${house(188, 110, 250, [3])}${house(470, 150, 210, [0, 1])}${house(740, 120, 260, [])}${house(1010, 140, 200, [2])}`,
  },
  {
    name: 'The hill, or a cloud',
    depth: 30,
    art: `<path d="M-60 -60H1260V760H-60Z" fill="${tone(5)}"/><circle cx="742" cy="130" r="42" fill="var(--straw, #c9973a)" opacity=".6"/><path d="M-60 470q170-150 330-110 130 30 240-60 130-100 260-20 160 90 250 60 140-50 250 40V760H-60Z" fill="${tone(19)}"/>`,
  },
];

const layers = scene.map(({ name, depth, art }) => ({
  name,
  depth,
  picture: <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: art }} />,
}));

export const Demo = (props: object) => (
  <div style={{ width: '100%', height: '100vh' }}>
    <DepthOfField label="What to look at, from near to far" {...props} layers={layers} />
  </div>
);
