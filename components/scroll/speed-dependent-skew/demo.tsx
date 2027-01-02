import type { CSSProperties } from 'react';
import { SpeedDependentSkew } from './react.tsx';

const cloth: Record<string, [number, number, string]> = {
  shirt: [150, 168, '<path d="M44 0h22q9 14 18 0h22l44 26-14 40-22-8v110H36V58l-22 8L0 26Z" fill="var(--c)"/><path d="M75 16v140" stroke="var(--card, #eef0f2)" stroke-width="3" stroke-dasharray="3 14"/>'],
  trousers: [104, 218, '<path d="M4 0h96l4 218H66L52 62 38 218H0Z" fill="var(--c)"/><path d="M4 16h96" stroke="var(--card, #eef0f2)" stroke-width="3"/>'],
  dress: [150, 214, '<path d="M50 0h12q13 22 26 0h12l6 70 44 130q-75 28-150 0L44 70Z" fill="var(--c)"/><path d="M44 74h62" stroke="var(--card, #eef0f2)" stroke-width="4"/>'],
  sock: [58, 104, '<path d="M12 0h34v56l10 14q6 20-10 30H18Q0 96 8 78l4-14Z" fill="var(--c)"/><path d="M12 14h34M12 24h34" stroke="var(--card, #eef0f2)" stroke-width="5"/>'],
  towel: [104, 186, '<path d="M0 0h104v186H0Z" fill="var(--c)"/><path d="M0 142h104M0 156h104" stroke="var(--card, #eef0f2)" stroke-width="6"/>'],
  vest: [96, 138, '<path d="M14 0h12q0 34 22 34T70 0h12q0 40 14 52v86H0V52Q14 40 14 0Z" fill="var(--c)"/>'],
  spider: [120, 92, '<path d="M0 0h120l-10 44q-26 0-36 44H46q-10-44-36-44Z" fill="var(--c)"/><path d="M0 10h120" stroke="var(--card, #eef0f2)" stroke-width="4"/>'],
};
const dyes = ['var(--foreground, #14171c)', 'var(--peacock, #1d4e9e)', 'var(--bronze, #9a4f2b)', 'var(--straw, #c9973a)', 'var(--plum, #6a2c63)', 'var(--slate, #4c545e)'];
const lines: [string, number, number][][] = [
  [['shirt', 1, 4], ['towel', 3, 24], ['sock', 0, 42], ['sock', 0, 50], ['dress', 2, 63], ['vest', 5, 85]],
  [['trousers', 0, 7], ['sheet', 0, 27], ['shirt', 4, 78]],
  [['dress', 3, 4], ['spider', 1, 27], ['spider', 2, 43], ['trousers', 5, 63], ['towel', 4, 82]],
  [['vest', 2, 6], ['sheet', 1, 24], ['shirt', 0, 76]],
  [['towel', 1, 5], ['shirt', 3, 24], ['trousers', 0, 47], ['dress', 4, 62], ['sock', 2, 86]],
  [['sock', 2, 48]],
];
const printed = ['Dry by four, if you scroll', 'This one was white'];
const notes = ['', '', '', '', '', 'There were two of these.'];

const css = `
.yard { width: 100%; height: 100vh; overflow-x: hidden; overflow-y: auto; container-type: size; color: var(--foreground); scrollbar-width: none; }
.yard:focus-visible { outline: 2px solid var(--ring); outline-offset: -4px; }
.yard .windy { --unit: clamp(0.56px, 100cqw / 1000, 1.5px); padding: 9cqh 0 30cqh; overflow: clip; }
.rope { position: relative; height: calc(300 * var(--unit)); }
.rope + .rope { margin-top: 5cqh; }
.rope-line { position: absolute; top: 0; left: 0; width: 100%; height: calc(26 * var(--unit)); overflow: visible; }
.rope-thing { position: absolute; left: calc(var(--x) * 1%); top: calc((26 - (var(--x) + var(--wide) / 20 - 50) * (var(--x) + var(--wide) / 20 - 50) * 0.0104) * var(--unit)); width: calc(var(--wide) * var(--unit)); }
.rope-thing svg { display: block; width: 100%; overflow: visible; }
.rope-thing::before, .rope-thing::after { position: absolute; z-index: 1; top: calc(-9 * var(--unit)); left: 16%; width: calc(7 * var(--unit)); height: calc(24 * var(--unit)); background: var(--straw); content: ''; }
.rope-thing::after { right: 16%; left: auto; }
.bedsheet { display: grid; place-items: center; height: calc(216 * var(--unit)); padding: 0 calc(30 * var(--unit)); background: var(--card); text-wrap: balance; font-size: calc(62 * var(--unit)); font-weight: 640; font-stretch: 82%; letter-spacing: -0.045em; line-height: 0.92; text-align: center; }
.rope-note { position: absolute; top: calc(170 * var(--unit)); left: 0; width: 100%; margin: 0; font-size: max(17px, calc(22 * var(--unit))); text-align: center; }
`;

export const Demo = (props: object) => (
  <div className="yard" tabIndex={0} role="region" aria-label="Washing day, six lines">
    <style>{css}</style>
    <SpeedDependentSkew {...props}>
      {lines.map((line, row) => (
        <div key={row} className="rope">
          <svg className="rope-line" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0Q50 52 100 0" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
          {line.map(([kind, dye, x], index) => {
            const [wide, high, drawing] = cloth[kind] ?? [440, 216, ''];
            return (
              <div key={index} className="rope-thing" data-weight={(0.5 + (wide * high) / 42000).toFixed(2)} style={{ '--x': x, '--wide': wide, '--c': dyes[dye] } as CSSProperties}>
                {drawing ? <svg viewBox={`0 0 ${wide} ${high}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawing }} /> : <div className="bedsheet">{printed[dye]}</div>}
              </div>
            );
          })}
          {notes[row] && <p className="rope-note">{notes[row]}</p>}
        </div>
      ))}
    </SpeedDependentSkew>
  </div>
);
