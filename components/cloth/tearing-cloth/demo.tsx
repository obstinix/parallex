import { useRef, useState } from 'react';
import { type ClothHandle, type ClothState, TearingCloth } from './react.tsx';

const css = `
.larder { display: grid; gap: 18px; width: min(820px, 92vw); }
.larder-door { aspect-ratio: 1.56; max-height: 74vh; }
.larder svg { display: block; width: 100%; height: 100%; }
.larder p { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin: 0; }
.larder button { min-height: 44px; padding: 0 20px; border: 0; border-radius: 99px; background: var(--foreground); color: var(--card); font: inherit; font-weight: 600; cursor: pointer; }
.larder button:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
@media (max-width: 560px) { .larder-door { aspect-ratio: 0.92; } }
`;

function print(brush: CanvasRenderingContext2D, width: number, height: number) {
  const lines = width < 560 ? ['Nothing', 'behind', 'here.'] : ['Nothing', 'behind here.'];
  const size = Math.min(width * (width < 560 ? 0.25 : 0.19), (height * 0.7) / lines.length);
  brush.fillStyle = '#eef0f2';
  brush.textBaseline = 'alphabetic';
  brush.font = `680 ${size}px 'Mona Sans', system-ui, sans-serif`;
  brush.fontStretch = 'condensed';
  brush.letterSpacing = `${-size * 0.045}px`;
  lines.forEach((line, index) => brush.fillText(line, 44, height - 92 - (lines.length - 1 - index) * size * 0.92));
  brush.font = `560 ${Math.max(16, size * 0.16)}px 'Mona Sans', system-ui, sans-serif`;
  brush.fontStretch = 'normal';
  brush.letterSpacing = '0px';
  brush.fillText('Please do not pull.', 46, height - 46);
}

const cat = `<svg viewBox="0 0 800 512" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A larder shelf. A black cat sits beside a fallen jar, with a biscuit in its mouth, and looks at you.">
  <path fill="#6a2c63" d="M0 0h800v512H0Z"/>
  <path fill="#57234f" d="M0 0h800v70H0Z"/>
  <path fill="#9a4f2b" d="M0 372h800v34H0Z"/>
  <path fill="#7d3e20" d="M0 406h800v14H0Z"/>
  <path fill="#57234f" d="M0 420h800v92H0Z"/>
  <g fill="#c9973a"><path d="M62 190h98v182H62Z"/><path fill="#14171c" d="M54 164h114v32H54Z"/><path fill="#eef0f2" d="M62 244h98v60H62Z"/></g>
  <g transform="translate(286 316) rotate(-96)"><path fill="#dde1e5" fill-opacity=".34" d="M-56-96h112v150q0 18-18 18h-76q-18 0-18-18Z"/><path fill="none" stroke="#eef0f2" stroke-width="4" d="M-56-96h112v150q0 18-18 18h-76q-18 0-18-18Z"/><path fill="#eef0f2" d="M-40-46h80v44h-80Z"/></g>
  <g fill="#e3ae3f" stroke="#9a4f2b" stroke-width="4"><circle cx="292" cy="330" r="18"/><circle cx="320" cy="346" r="20"/><ellipse cx="356" cy="362" rx="20" ry="10"/><circle cx="394" cy="354" r="18"/><circle cx="432" cy="360" r="12"/></g>
  <g transform="translate(244 0)">
  <g fill="#14171c"><path d="M330 372c-22-70 0-128 54-150 62-10 108 34 104 98 0 24-4 40-10 52Z"/><path d="M474 356c40 10 62-14 58-50-2-20 20-20 22 0 4 48-34 82-84 72Z"/><path d="M322 214c-8-34-8-62-2-92l38 34q22-8 46-4l34-36c8 30 8 60 2 92-8 42-38 62-64 60s-48-20-54-54Z"/></g>
  <g class="cat-eyes"><circle cx="354" cy="196" r="17" fill="#e3ae3f"/><circle cx="406" cy="194" r="17" fill="#e3ae3f"/><circle cx="355" cy="197" r="11" fill="#14171c"/><circle cx="405" cy="195" r="11" fill="#14171c"/><circle cx="351" cy="192" r="3.6" fill="#eef0f2"/><circle cx="401" cy="190" r="3.6" fill="#eef0f2"/></g>
  <path fill="#d98a8a" d="m374 216 7 7 7-7Z"/>
  <circle cx="381" cy="246" r="23" fill="#e3ae3f" stroke="#9a4f2b" stroke-width="4"/>
  <g fill="#9a4f2b"><circle cx="373" cy="240" r="3.4"/><circle cx="388" cy="238" r="3.4"/><circle cx="380" cy="254" r="3.4"/><circle cx="392" cy="252" r="3"/></g>
  <g fill="none" stroke="#eef0f2" stroke-width="2.4" stroke-linecap="round" opacity=".7"><path d="M342 222l-40-6M342 230l-38 6M420 220l40-8M420 228l40 4"/></g>
  <g fill="#e3ae3f"><circle cx="352" cy="362" r="4"/><circle cx="440" cy="366" r="5"/><circle cx="420" cy="358" r="3"/><circle cx="300" cy="366" r="4"/></g>
  </g>
</svg>`;

export function Demo(props: object) {
  const cloth = useRef<ClothHandle>(null);
  const [state, setState] = useState<ClothState>('whole');
  return (
    <div className="larder">
      <style>{css}</style>
      <div className="larder-door">
        <TearingCloth {...props} ref={cloth} label="Denim, printed: Nothing behind here. Please do not pull." draw={print} onState={setState}>
          <div style={{ height: '100%' }} dangerouslySetInnerHTML={{ __html: cat }} />
        </TearingCloth>
      </div>
      <p>
        <button type="button" onClick={() => (state === 'whole' ? cloth.current?.tear() : cloth.current?.sew())}>
          {state === 'whole' ? 'Tear it for me' : 'Sew it up'}
        </button>
        <span role="status">{state === 'open' ? 'You have seen nothing.' : ''}</span>
      </p>
    </div>
  );
}
