import { useState } from 'react';
import { EmbroideredWord } from './react.tsx';

const css = `
.hoop { display: grid; justify-items: center; gap: 18px; width: min(540px, 92vw); }
.hoop-ring { position: relative; width: min(100%, 68vh); aspect-ratio: 1; }
.hoop-ring > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.hoop-word { position: absolute; inset: 21% 13% 31%; }
.hoop label { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 14px; font-size: 18px; font-weight: 560; }
.hoop input { box-sizing: border-box; width: 250px; min-height: 48px; padding: 0 16px; border: 2px solid var(--foreground); border-radius: 12px; background: var(--card); color: var(--foreground); font: inherit; }
.hoop input:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
`;

const hoop = `<svg viewBox="0 0 600 600" aria-hidden="true">
  <filter id="linen" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012 .5" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .33  0 0 0 0 .2  1.1 0 0 0 -.42" result="weft"/><feTurbulence type="fractalNoise" baseFrequency=".5 .012" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .98  0 0 0 0 .92  1.3 0 0 0 -.45" result="warp"/><feMerge result="weave"><feMergeNode in="weft"/><feMergeNode in="warp"/></feMerge><feComposite in="weave" in2="SourceAlpha" operator="in" result="cut"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="cut"/></feMerge></filter>
  <path fill="#b98a4e" d="M276 2h48v34h-48Z"/><path fill="#d8b25c" d="M262 10h76v14h-76Z"/><circle cx="346" cy="17" r="13" fill="#d8b25c"/><path stroke="#7c5a1c" stroke-width="3" d="M338 17h16"/>
  <circle cx="300" cy="312" r="284" fill="#b98a4e"/><circle cx="300" cy="312" r="273" fill="#d3a769"/><circle cx="300" cy="312" r="262" fill="#8d6431"/>
  <circle cx="300" cy="312" r="258" fill="#e6dcc6" filter="url(#linen)"/>
  <g fill="none" stroke-width="2.6" stroke-linecap="round"><path stroke="#b3262e" d="M298 433l5 5m0-5-5 5M291 440l5 5m0-5-5 5M298 440l5 5m0-5-5 5M305 440l5 5m0-5-5 5M284 447l5 5m0-5-5 5M291 447l5 5m0-5-5 5M298 447l5 5m0-5-5 5M305 447l5 5m0-5-5 5M312 447l5 5m0-5-5 5M277 454l5 5m0-5-5 5M284 454l5 5m0-5-5 5M291 454l5 5m0-5-5 5M298 454l5 5m0-5-5 5M305 454l5 5m0-5-5 5M312 454l5 5m0-5-5 5M319 454l5 5m0-5-5 5M270 461l5 5m0-5-5 5M277 461l5 5m0-5-5 5M284 461l5 5m0-5-5 5M291 461l5 5m0-5-5 5M298 461l5 5m0-5-5 5M305 461l5 5m0-5-5 5M312 461l5 5m0-5-5 5M319 461l5 5m0-5-5 5M326 461l5 5m0-5-5 5"/><path stroke="#1b5e48" d="M277 468l5 5m0-5-5 5M319 468l5 5m0-5-5 5M277 475l5 5m0-5-5 5M319 475l5 5m0-5-5 5M277 482l5 5m0-5-5 5M319 482l5 5m0-5-5 5M277 489l5 5m0-5-5 5M319 489l5 5m0-5-5 5M277 496l5 5m0-5-5 5M284 496l5 5m0-5-5 5M291 496l5 5m0-5-5 5M298 496l5 5m0-5-5 5M305 496l5 5m0-5-5 5M319 496l5 5m0-5-5 5"/><path stroke="#d99a1c" d="M291 475l5 5m0-5-5 5M298 475l5 5m0-5-5 5M291 482l5 5m0-5-5 5M298 482l5 5m0-5-5 5"/><path stroke="#5b3a1e" d="M312 482l5 5m0-5-5 5M312 489l5 5m0-5-5 5M312 496l5 5m0-5-5 5"/></g>
</svg>`;

export function Demo(props: object) {
  const [text, setText] = useState('Home, mostly');
  return (
    <div className="hoop">
      <style>{css}</style>
      <div className="hoop-ring">
        <div className="hoop-art" dangerouslySetInnerHTML={{ __html: hoop }} />
        <div className="hoop-word">
          <EmbroideredWord {...props} text={text} />
        </div>
      </div>
      <label>
        Sew something else
        <input value={text} maxLength={28} spellCheck={false} autoComplete="off" onChange={(event) => setText(event.target.value)} />
      </label>
    </div>
  );
}
