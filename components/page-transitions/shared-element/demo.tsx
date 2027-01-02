import { SharedElement } from './react.tsx';

const spread = (count: number, draw: (i: number, share: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i, i / (count - 1))).join('');
const water = spread(5, (i) => `M0 ${176 + i * 9}q15 -5 30 0${'t30 0'.repeat(14)}`);

const bridges = [
  {
    name: 'Ormsay arch',
    built: '1877',
    span: '61 m',
    note: 'Dry stone, no mortar. It stands because every stone in it is trying to fall.',
    line: `M0 96H420M28 168C60 30 360 30 392 168${spread(17, (i, s) => `M${30 + s * 360} 96V${168 - Math.sin(s * Math.PI) * 103}`)}`,
    wide: 'M0 88H420',
  },
  {
    name: 'Vatra crossing',
    built: '1931',
    span: '312 m',
    note: 'Two towers and one cable. The deck weighs less than the cars it was built for.',
    line: `M0 132H420M0 118Q50 96 104 30Q210 168 316 30Q370 96 420 118${spread(23, (_, s) => {
      const x = 104 + s * 212;
      return `M${x.toFixed(1)} 132V${(30 + (1 - ((x - 210) / 106) ** 2) * 69).toFixed(1)}`;
    })}`,
    wide: 'M104 168V24M316 168V24M0 132H420',
  },
  {
    name: 'Low Ferry truss',
    built: '1902',
    span: '144 m',
    note: 'Nine thousand rivets, each one heated, thrown and caught by hand. Four were dropped.',
    line: `M0 142H420M14 62H406${spread(8, (i) => `M${14 + i * 49} 142L${38.5 + i * 49} 62L${63 + i * 49} 142M${38.5 + i * 49} 62V142`)}`,
    wide: 'M0 142H420M14 62H406M14 62V142M406 62V142',
  },
  {
    name: 'Corran stays',
    built: '2009',
    span: '228 m',
    note: 'One mast, leaning back. The forty cables are tuned twice a year, a little under a G.',
    line: `M0 138H420${spread(20, (_, s) => `M${150 - s * 22} ${22 + s * 76}L${168 + (1 - s) * 236} 138`)}${spread(10, (_, s) => `M${150 - s * 20} ${22 + s * 70}L${(1 - s) * 92} 138`)}`,
    wide: 'M152 14L112 172M0 138H420',
  },
];

const drawBridge = ({ line, wide }: (typeof bridges)[number]) =>
  `<path d="${water}" stroke-width="1.4" opacity="0.45"/><path d="${line}" stroke-width="1.8"/><path d="${wide}" stroke-width="7"/>`;

const css = `
.bridges { width: min(520px, 94vw); height: min(520px, 92vh); border-radius: 20px; background: var(--card); overflow: hidden; }
.bridges .shared-picture, .bridges .shared-carrier { background: var(--foreground); color: var(--card); }
.bridges .shared-name { padding: 0 2px; font-size: 16px; font-weight: 550; }
.bridges h2 { font-size: 34px; font-weight: 600; font-stretch: 86%; letter-spacing: -0.035em; line-height: 1; }
.bridges p { max-width: 40ch; margin: 10px 0 16px; line-height: 1.45; }
`;

const items = bridges.map((bridge) => ({
  name: bridge.name,
  picture: (
    <svg viewBox="0 0 420 210" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawBridge(bridge) }} />
  ),
  page: (
    <p>
      {bridge.built}, {bridge.span}. {bridge.note}
    </p>
  ),
}));

export const Demo = (props: object) => (
  <div className="bridges">
    <style>{css}</style>
    <SharedElement label="Four bridges" {...props} items={items} />
  </div>
);
