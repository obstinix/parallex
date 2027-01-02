import { ButtonedFlap } from './react.tsx';

const css = `
.pyjama { position: relative; box-sizing: border-box; width: min(470px, 92vw); height: 620px; padding: 64px 52px 0; overflow: hidden; border-radius: 26px; }
.pyjama::before { position: absolute; inset: 0; background: repeating-linear-gradient(45deg, rgb(255 255 255 / .07) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgb(244 226 190 / .62) 0 2px, transparent 2px 48px), repeating-linear-gradient(rgb(244 226 190 / .62) 0 2px, transparent 2px 48px), repeating-linear-gradient(90deg, transparent 0 14px, rgb(28 26 44 / .52) 14px 36px, transparent 36px 48px), repeating-linear-gradient(transparent 0 14px, rgb(28 26 44 / .52) 14px 36px, transparent 36px 48px), #a82d26; content: ''; }
.care { box-sizing: border-box; min-height: 100%; padding: 20px 26px 18px; color: #3a2413; font-size: 17px; line-height: 1.34; }
.care h3 { margin: 0 0 9px; font-size: 23px; font-weight: 640; letter-spacing: -.02em; }
.care ul { display: grid; gap: 5px; margin: 0; padding: 0; list-style: none; }
.care li { display: flex; gap: 11px; align-items: center; }
.care svg { flex: none; width: 27px; height: 25px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
`;

export function Demo(props: object) {
  return (
    <div className="pyjama">
      <style>{css}</style>
      <ButtonedFlap label="Washing instructions" {...props}>
        <div className="care">
          <h3>You found the small print</h3>
          <ul>
            <li><svg viewBox="0 0 30 27" aria-hidden="true"><path d="m2 7 4 17h18l4-17M2 9q4-4 8 0t9 0 9 0" /></svg>Wash before the wedding.</li>
            <li><svg viewBox="0 0 30 27" aria-hidden="true"><path d="M3 23h24q0-12-10-12H9M3 23q0-6 7-6h15M4 3l22 22M26 3 4 25" /></svg>Do not wear to the wedding.</li>
            <li><svg viewBox="0 0 30 27" aria-hidden="true"><path d="M4 2h22v23H4ZM4 8q11 9 22 0" /></svg>Dries by itself. Let it.</li>
          </ul>
        </div>
      </ButtonedFlap>
    </div>
  );
}
