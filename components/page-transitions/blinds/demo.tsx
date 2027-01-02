import { useState } from 'react';
import { Blinds } from './react.tsx';

const wheel = (x: number, y: number, wide: number, high: number, rind: string) => `<path d="M${x} ${y - high}h${wide}v${high}H${x}Z" fill="${rind}"/><path d="M${x} ${y - high}q${wide / 2} ${-wide * 0.16} ${wide} 0-${wide / 2} ${wide * 0.16}-${wide} 0Z" fill="#f0e3bd"/>`;
const wedge = (x: number, y: number, size: number, paint: string, holes = true) => `<path d="M${x} ${y}v${-size * 0.52}l${size} ${-size * 0.3}V${y}Z" fill="${paint}"/><path d="M${x} ${y - size * 0.52}l${size * 0.74}-${size * 0.44} ${size * 0.26} ${size * 0.14}Z" fill="#f0e3bd"/>${holes ? `<g fill="#8f6420"><circle cx="${x + size * 0.3}" cy="${y - size * 0.3}" r="${size * 0.07}"/><circle cx="${x + size * 0.66}" cy="${y - size * 0.5}" r="${size * 0.05}"/><circle cx="${x + size * 0.74}" cy="${y - size * 0.2}" r="${size * 0.09}"/></g>` : ''}`;
const ticket = (x: number, y: number, text: string) => `<path d="M${x} ${y}h62v27h-62Z" fill="#eef0f2"/><text x="${x + 31}" y="${y + 20}" text-anchor="middle" font-size="18" font-weight="650" fill="#14171c">${text}</text>`;

const shop = `<path d="M0 0h960v600H0Z" fill="#2b3038"/><path d="M0 0h960v60H0Z" fill="#14171c"/>
  <path d="M480 0v78" stroke="#eef0f2" stroke-width="4"/><path d="M430 112q50-64 100 0Z" fill="#eef0f2"/><path d="M430 112h100L760 420H200Z" fill="#eef0f2" opacity=".07"/><circle cx="480" cy="118" r="13" fill="#f0e3bd"/>
  <path d="M0 268h960v14H0ZM0 462h960v138H0Z" fill="#9a4f2b"/><path d="M0 462h960v16H0Z" fill="#c8763f"/>
  ${wheel(90, 268, 150, 50, '#c9973a')}${wheel(104, 218, 122, 42, '#9a2f2b')}${wheel(300, 268, 96, 66, '#dde1e5')}${wheel(620, 268, 130, 38, '#9a2f2b')}${wheel(630, 230, 110, 38, '#c9973a')}${wheel(640, 192, 90, 34, '#dde1e5')}${wheel(810, 268, 84, 84, '#c9973a')}
  ${wedge(110, 462, 190, '#dba63f')}${wheel(390, 462, 180, 64, '#c9973a')}${wheel(412, 398, 136, 52, '#dde1e5')}${wedge(660, 462, 150, '#e6ddc4', false)}
  ${ticket(178, 468, '4.20')}${ticket(450, 468, '3.90')}${ticket(704, 468, 'Ask')}`;

const css = `
.shop { width: 100%; height: 100vh; }
.shop section { position: relative; display: flex; flex-direction: column; align-items: start; justify-content: space-between; box-sizing: border-box; height: 100%; padding: clamp(22px, 5vw, 60px); overflow: hidden; }
.shop-blind { background: repeating-linear-gradient(transparent 0 calc(100% / 9 - 2px), rgb(0 0 0 / 0.22) 0 calc(100% / 9)), linear-gradient(90deg, transparent 15%, rgb(0 0 0 / 0.22) 0 calc(15% + 3px), transparent 0 85%, rgb(0 0 0 / 0.22) 0 calc(85% + 3px), transparent 0), var(--straw); color: #14171c; }
.shop-open { background: #2b3038; color: #eef0f2; }
.shop-open > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.shop h2 { position: relative; margin: 0; font-size: clamp(72px, 19vw, 230px); font-weight: 640; font-stretch: 78%; letter-spacing: -0.055em; line-height: 0.8; }
.shop-open h2 { font-size: clamp(40px, 7vw, 84px); line-height: 0.9; }
.shop button { position: relative; height: 48px; padding: 0 24px; border: 0; border-radius: 99px; background: #14171c; color: #eef0f2; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
.shop-open button { background: #eef0f2; color: #14171c; }
.shop button:focus-visible { outline: 3px solid currentColor; outline-offset: -6px; }
.shop button {
  transition: translate 220ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 140ms;
}
.shop button:active {
  translate: 0 4px;
  transition-duration: 0s;
}
@media (hover: hover) {
  .shop button:hover {
    background-color: color-mix(in srgb, var(--foreground, #14171c), var(--card, #eef0f2) 18%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .shop button {
    transition: none;
  }
}
`;

export function Demo(props: object) {
  const [at, setAt] = useState(0);
  return (
    <div className="shop">
      <style>{css}</style>
      <Blinds
        {...props}
        at={at}
        pages={[
          <section key="shut" className="shop-blind" aria-label="The blind is down">
            <h2>
              Back
              <br />
              at two
            </h2>
            <button type="button" onClick={() => setAt(1)}>Look through</button>
          </section>,
          <section key="open" className="shop-open" aria-label="A cheese shop">
            <svg viewBox="0 0 960 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: shop }} />
            <h2>It is ten past two.</h2>
            <button type="button" onClick={() => setAt(0)}>Let it down again</button>
          </section>,
        ]}
      />
    </div>
  );
}
