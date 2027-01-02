import { useState } from 'react';
import { Zip } from './react.tsx';

const css = `
.tent { display: grid; gap: 16px; width: min(560px, 92vw); }
.tent-wall { height: min(560px, 74vh); border-radius: 18px; overflow: hidden; }
.tent-night svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.tent p { min-height: 1.4em; margin: 0; font-size: 20px; font-weight: 560; letter-spacing: -0.01em; text-align: center; }
`;

const cow = `<svg viewBox="0 0 560 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Night. A cow stands very close, chewing grass, and looks at you.">
  <path fill="#14233c" d="M0 0h560v560H0Z"/>
  <g fill="#dfe6ee"><circle cx="60" cy="60" r="2.4"/><circle cx="128" cy="128" r="1.8"/><circle cx="212" cy="44" r="2"/><circle cx="346" cy="70" r="2.4"/><circle cx="500" cy="180" r="2"/><circle cx="40" cy="220" r="2"/><circle cx="420" cy="34" r="1.6"/></g>
  <circle cx="452" cy="96" r="38" fill="#f1e3b4"/><circle cx="438" cy="86" r="36" fill="#14233c"/>
  <path fill="#22402f" d="M0 412q140-52 280-22t280-14v184H0Z"/>
  <g fill="#14171c"><path d="M84 560c-8-116 48-196 196-196s204 80 196 196Z"/></g>
  <path fill="#eef0f2" d="M196 560c0-90 30-150 84-150s84 60 84 150Z"/>
  <g fill="#d9cfa8"><path d="M188 176c-30-8-44-34-38-62 14 22 32 28 54 32ZM372 176c30-8 44-34 38-62-14 22-32 28-54 32Z"/></g>
  <g fill="#14171c"><path d="M182 214c-40-26-88-20-112 8 34 34 84 36 118 20ZM378 214c40-26 88-20 112 8-34 34-84 36-118 20Z"/></g>
  <path fill="#d98a8a" d="M166 222c-26-10-50-8-68 2 24 16 50 16 70 10ZM394 222c26-10 50-8 68 2-24 16-50 16-70 10Z"/>
  <path fill="#e3ae3f" d="M440 228h38q6 0 6 6v34q0 6-6 6h-38q-6 0-6-6v-34q0-6 6-6Z"/><text x="459" y="260" font-size="25" font-weight="700" text-anchor="middle" fill="#14171c">27</text>
  <path fill="#eef0f2" d="M178 196c10-40 54-58 102-58s92 18 102 58c8 40-6 84-18 124-8 30-32 46-84 46s-76-16-84-46c-12-40-26-84-18-124Z"/>
  <path fill="#14171c" d="M178 196c10-40 48-56 84-58 6 30-4 62-16 84-14 26-34 44-56 44-10-24-16-48-12-70ZM382 196c-6-26-28-44-58-52-8 26 0 54 14 72 10 14 24 24 38 26 6-16 8-32 6-46Z"/>
  <g class="cow-eyes"><ellipse cx="222" cy="226" rx="22" ry="21" fill="#eef0f2"/><ellipse cx="338" cy="226" rx="22" ry="21" fill="#eef0f2"/><circle cx="225" cy="230" r="13" fill="#14171c"/><circle cx="335" cy="230" r="13" fill="#14171c"/><circle cx="221" cy="225" r="4" fill="#eef0f2"/><circle cx="331" cy="225" r="4" fill="#eef0f2"/><path fill="#14171c" d="M198 222c4-20 44-22 50 0-14-8-36-8-50 0ZM312 222c6-22 46-20 50 0-14-8-36-8-50 0Z"/></g>
  <path fill="#e7a7a4" d="M190 332c0-34 40-52 90-52s90 18 90 52c0 36-40 54-90 54s-90-18-90-54Z"/>
  <g fill="#7d3e3c"><ellipse cx="248" cy="318" rx="13" ry="9" transform="rotate(-18 248 318)"/><ellipse cx="312" cy="318" rx="13" ry="9" transform="rotate(18 312 318)"/></g>
  <path d="M226 352q54 22 108 0" fill="none" stroke="#7d3e3c" stroke-width="5" stroke-linecap="round"/>
  <g fill="none" stroke="#7fa650" stroke-width="6" stroke-linecap="round"><path d="M300 360q34 8 52 42M312 358q36 0 66 24M292 362q20 20 22 50"/></g>
</svg>`;

const said = (open: number) => (open < 4 ? 'Something is breathing outside.' : open < 45 ? 'It has ears.' : open < 80 ? 'It is looking at you.' : 'It is only Berta.');

export function Demo(props: object) {
  const [open, setOpen] = useState(0);
  return (
    <div className="tent">
      <style>{css}</style>
      <div className="tent-wall">
        <Zip {...props} label="Door of the tent" onValueChange={setOpen}>
          <div className="tent-night" dangerouslySetInnerHTML={{ __html: cow }} />
        </Zip>
      </div>
      <p role="status">{said(open)}</p>
    </div>
  );
}
