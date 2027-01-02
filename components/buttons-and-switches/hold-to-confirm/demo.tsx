import { useRef, useState } from 'react';
import { HoldToConfirm } from './react.tsx';

const strips = Array.from({ length: 15 }, (_, index) => index);
const papers = [
  ['The only copy', 'It was the photocopy.'],
  ['The other copy', 'That was the real one.'],
  ['The recipe', 'Ines knows it by heart.'],
];
function shred(share: number, done: boolean) {
  const fed = done ? 1 : share;
  return strips
    .map((index) => {
      const sway = Math.sin(index * 2.4 + fed * 9) * 5 * fed;
      const late = Math.max(0, fed - Math.abs(Math.sin(index * 1.7)) * 0.05);
      const long = late * 236;
      const x = 62 + index * 13;
      return `<path d="M${x} 262q${sway.toFixed(1)} ${(long / 2).toFixed(1)} ${(sway * 0.4).toFixed(1)} ${long.toFixed(1)}h10.4q${(sway * 0.6).toFixed(1)} -${(long / 2).toFixed(1)} ${(-sway * 0.4).toFixed(1)} -${long.toFixed(1)}Z"/>`;
    })
    .join('');
}

const css = `
.shredder { position: relative; display: grid; justify-items: center; width: min(420px, 92vw); text-align: center; }
.shredder > svg { display: block; width: min(330px, 78vw, 42vh); overflow: visible; }
.shredder-paper { transform: translateY(calc(var(--fed, 0) * 236px)); }
.shredder .hold { margin-top: 22px; }
.shredder output { min-height: 1.3em; margin-top: 16px; font-size: 18px; }
`;

export function Demo(props: object) {
  const scene = useRef<SVGSVGElement>(null);
  const [gone, setGone] = useState(0);
  const [done, setDone] = useState(false);
  const draw = (share: number) => {
    if (done && share > 0) return;
    scene.current!.style.setProperty('--fed', String(done ? 1 : share));
    scene.current!.querySelector('.shredder-strips')!.innerHTML = shred(share, done);
  };
  return (
    <div className="shredder">
      <style>{css}</style>
      <svg ref={scene} viewBox="0 0 320 500" role="img" aria-label={`A paper that says: ${papers[gone % 3]![0]}`}>
        <defs>
          <clipPath id="above-the-slot">
            <path d="M0-60h320v312H0Z" />
          </clipPath>
        </defs>
        <g className="shredder-strips" fill="var(--card)" stroke="var(--slate)" strokeWidth="1" />
        <g clipPath="url(#above-the-slot)">
          <g key={gone} className="shredder-paper">
            <path d="M60 4h200v248H60Z" fill="var(--card)" stroke="var(--slate)" strokeWidth="1.5" />
            <text x="80" y="52" fontSize="25" fontWeight="680" fill="currentColor">{papers[gone % 3]![0]}</text>
            <path d="M80 82h160M80 104h146M80 126h158M80 148h120M80 184h152M80 206h90" stroke="var(--slate)" strokeWidth="6" strokeLinecap="round" opacity=".45" />
          </g>
        </g>
        <path d="M14 244h292q10 0 10 10v52q0 10-10 10H14q-10 0-10-10v-52q0-10 10-10Z" fill="var(--foreground)" />
        <path d="M44 254h232" stroke="var(--slate)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="288" cy="288" r="6" fill="#d8453c" />
      </svg>
      <HoldToConfirm
        {...props}
        onHold={draw}
        onConfirm={() => {
          if (done) {
            setDone(false);
            setGone(gone + 1);
            scene.current!.style.setProperty('--fed', '0');
            scene.current!.querySelector('.shredder-strips')!.innerHTML = '';
          } else {
            setDone(true);
            scene.current!.style.setProperty('--fed', '1');
            scene.current!.querySelector('.shredder-strips')!.innerHTML = shred(1, true);
          }
        }}
      >
        {done ? 'Hold for another' : 'Hold to shred'}
      </HoldToConfirm>
      <output>{done ? papers[gone % 3]![1] : ''}</output>
    </div>
  );
}
