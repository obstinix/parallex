import { useState } from 'react';
import { FileDrop } from './react.tsx';

const counted = (count: number) => (count === 0 ? 'Nothing leaves your computer. It is only a box.' : count === 1 ? 'One. That is how it starts.' : count < 4 ? `${count} things you will look for later.` : `${count}. It still closes.`);

const css = `
.shoebox { width: min(420px, 86vw); padding-top: 110px; }
.shoebox .drop-zone { height: 232px; }
.shoebox-inside { position: absolute; top: calc(74px - var(--lift, 0px)); right: 0; left: 0; height: var(--lift, 0px); background: #7d4a28; }
.shoebox-back { position: absolute; top: 74px; right: 10px; left: 10px; height: 70px; background: #5f3a20; }
.shoebox-papers { position: absolute; z-index: 0; top: 50px; right: 44px; left: 44px; height: 80px; }
.shoebox-papers i { position: absolute; bottom: 0; width: 34%; height: 100%; background: #fff; }
.shoebox-papers i:nth-child(1) { left: 2%; height: 74%; rotate: -4deg; }
.shoebox-papers i:nth-child(2) { left: 30%; background: #f4dfa4; rotate: 2deg; }
.shoebox-papers i:nth-child(3) { right: 2%; height: 84%; background: #cfdcf2; rotate: 5deg; }
.shoebox-lid { position: absolute; z-index: 3; top: 66px; right: 0; left: 0; height: 37px; border-radius: 3px; background: #b06a38; transform: translateY(calc(var(--lift, 0px) * -1)) scaleY(calc(1 - var(--open, 0) * 0.55)); transform-origin: 50% 0; pointer-events: none; }
.shoebox .drop-label { position: absolute; right: 10px; bottom: 0; left: 10px; box-sizing: border-box; height: 130px; padding: 26px 22px 0; background: #9a5a2e; color: #fff; font-size: 18px; line-height: 1.25; }
.shoebox .drop-label b { display: block; font-size: clamp(26px, 6.4vw, 34px); font-weight: 640; font-stretch: 84%; letter-spacing: -0.035em; line-height: 1.05; }
.shoebox .drop-label span { text-decoration: underline; text-underline-offset: 3px; }
.shoebox p { margin: 18px 4px 6px; font-size: 18px; line-height: 1.3; }
`;

export function Demo(props: object) {
  const [count, setCount] = useState(0);
  return (
    <div className="shoebox">
      <style>{css}</style>
      <FileDrop label="Receipts, photos, all of it" {...props} onFiles={(files) => setCount(files.length)}>
        <div className="shoebox-inside" />
        <div className="shoebox-back" />
        <div className="shoebox-papers">
          <i />
          <i />
          <i />
        </div>
        <div className="shoebox-lid" />
      </FileDrop>
      <p>{counted(count)}</p>
    </div>
  );
}
