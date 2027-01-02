import { OpeningMask } from './react.tsx';

const bolts = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * 2 * Math.PI;
  return <circle key={i} cx={100 + Math.cos(angle) * 110} cy={100 + Math.sin(angle) * 110} r="2.6" fill="var(--background)" />;
});
const stars = Array.from({ length: 70 }, (_, i) => `M${(i * 233) % 1200} ${(i * 97) % 400}h${1 + (i % 3)}`).join('');
const swell = Array.from({ length: 15 }, (_, i) => {
  const y = 520 + i * i * 1.7 + i * 7;
  const long = 60 + i * 12;
  return <path key={i} d={`M-60 ${y}q${long / 2} -${4 + i * 1.3} ${long} 0${`t${long} 0`.repeat(Math.ceil(1400 / long))}`} strokeWidth={1.5 + i * 0.28} />;
});

const css = `
.cabin { width: 100%; height: 100vh; overflow-y: auto; container-type: size; background: var(--background); color: var(--foreground); scrollbar-width: none; }
.cabin h2 { position: absolute; top: 50%; margin: 0; font-size: clamp(40px, 11cqw, 132px); font-weight: 620; font-stretch: 84%; letter-spacing: -0.045em; line-height: 0.9; translate: 0 -54%; }
.cabin h2:first-child { left: 5cqw; transform: translateX(calc(var(--open, 0) * -40cqw)); }
.cabin h2:last-child { right: 5cqw; transform: translateX(calc(var(--open, 0) * 40cqw)); }
.cabin svg { display: block; width: 100%; height: 100%; }
.cabin .opening-mask-rim svg { overflow: visible; }
.sea { height: 100%; background: #10151c; }
.sea p { position: absolute; top: 47cqh; left: 5cqw; max-width: 26ch; margin: 0; color: #e6e9ec; font-size: 19px; line-height: 1.45; opacity: calc((var(--open, 0) - 0.75) * 4); }
.beam { transform-origin: 842px 236px; transform: rotate(calc(-24deg + var(--open, 0) * 42deg)); }
`;

export const Demo = (props: object) => (
  <div className="cabin" tabIndex={0} role="region" aria-label="Looking out of a porthole">
    <style>{css}</style>
    <OpeningMask
      {...props}
      before={
        <>
          <h2>Look</h2>
          <h2>out</h2>
        </>
      }
      rim={
        <svg viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="110" fill="none" stroke="currentColor" strokeWidth="20" />
          {bolts}
        </svg>
      }
    >
      <div className="sea">
        <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A lighthouse at night over a rolling sea">
          <rect width="1200" height="760" fill="#10151c" />
          <path d={stars} stroke="#98a1ac" strokeWidth="1.6" strokeLinecap="round" />
          <g className="beam">
            <path d="M842 236 60 96v230Z" fill="#e6e9ec" opacity="0.16" />
            <path d="M842 236 60 160v100Z" fill="#e6e9ec" opacity="0.3" />
          </g>
          <path d="M826 252h32l14 268h-60ZM822 246h40v8h-40ZM830 222h24v24h-24ZM842 204l16 18h-32Z" fill="#e6e9ec" />
          <path d="M824 300h36l3 46h-42ZM818 398h48l2 50h-52Z" fill="#10151c" />
          <path d="M690 528c40-26 90-34 150-30 70 4 130 10 176 34l40 40H640Z" fill="#05070a" />
          <g fill="none" stroke="#98a1ac">{swell}</g>
        </svg>
        <p>Skerrow light, 02:10. Two flashes every fifteen seconds, and nobody awake to count them.</p>
      </div>
    </OpeningMask>
  </div>
);
