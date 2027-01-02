import { Lightbox } from './react.tsx';

const thumb = (x: number, y: number, turn: number, size = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><path d="M-46 150V-20q0-62 46-62t46 62v170Z" fill="#e0a585"/><path d="M-27-20q0-42 27-42t27 42-27 24-27-24Z" fill="#f2c9b4"/><path d="M-24 44q24 9 48 0M-22 58q22 8 44 0" fill="none" stroke="#c98465" stroke-width="4" stroke-linecap="round"/></g>`;
const holidays: [string, string][] = [
  ['Ines at the castle', `<path d="M0 0h300v200H0Z" fill="#9cc3dd"/><path d="M0 150q80-30 160-14t140-12v76H0Z" fill="#6d8a55"/><path d="M96 136V66h14v10h12V66h14v10h12V46h12V36h14v10h12V36h14v10h10v20h14v10h12V66h14v70Z" fill="#b9aa90"/><path d="M160 136v-26q12-16 24 0v26Z" fill="#5e5342"/><circle cx="62" cy="128" r="9" fill="#8a5233"/><path d="M50 172v-22q12-16 24 0v22Z" fill="#b5302a"/>${thumb(262, 168, -24, 0.86)}`],
  ['The sea, mostly', `<path d="M0 0h300v200H0Z" fill="#f0c98a"/><circle cx="96" cy="92" r="28" fill="#e2703a"/><path d="M0 104h300v96H0Z" fill="#2f5f8f"/><path d="M60 118h72M76 132h40M88 146h18" stroke="#f0c98a" stroke-width="5" stroke-linecap="round"/>${thumb(226, 150, 10, 1.15)}`],
  ['A rare bird', `<path d="M0 0h300v200H0Z" fill="#c9dbe4"/><path d="M-10 156q120-30 320-14" stroke="#5e4634" stroke-width="13" fill="none"/><path d="M62 132q-4-40 32-42 24 2 26 26l24 14-42 8q-22 8-40-6Z" fill="#1d4e9e"/><path d="M92 90l-4-14 12 10Z" fill="#1d4e9e"/>${thumb(188, 118, -6, 1.5)}`],
  ['Everybody, before lunch', `<path d="M0 0h300v200H0Z" fill="#dfe6c8"/><path d="M0 150h300v50H0Z" fill="#8a9b6e"/>${[[50, '#c98a5a', '#1d4e9e'], [98, '#8a5233', '#eef0f2'], [146, '#e0b48a', '#6a2c63'], [196, '#c98a5a', '#14171c']].map(([x, face, coat]) => `<path d="M${Number(x) - 22} 190v-54q22-26 44 0v54Z" fill="${coat}"/><circle cx="${x}" cy="104" r="17" fill="${face}"/>`).join('')}${thumb(150, 92, 90, 1.1)}`],
  ['No thumb. No focus either', `<defs><filter id="soft-slide" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter></defs><path d="M0 0h300v200H0Z" fill="#b8a2c8"/><g filter="url(#soft-slide)"><path d="M-20 150 90 50l70 70 50-40 120 90v60H-20Z" fill="#5a3f72"/><circle cx="226" cy="52" r="22" fill="#f0e2a8"/><path d="M110 200v-50q24-30 48 0v50Z" fill="#b5302a"/></g>`],
  ['Whose is the other one?', `<path d="M0 0h300v200H0Z" fill="#3a5f54"/><path d="M0 132q150-44 300 0v68H0Z" fill="#27443c"/><path d="M146 138l-30-62h22l-14-26h24l-4-26 30 48h-16l24 34h-18l12 32Z" fill="#8a9b6e"/>${thumb(36, 160, 26, 1.05)}${thumb(268, 152, -20, 1)}`],
];
const mount = (picture: string) => `<path d="M12 0h296q12 0 12 12v296q0 12-12 12H12q-12 0-12-12V12Q0 0 12 0Z" fill="#fbfaf6"/><path d="M12 1h296q11 0 11 11v296q0 11-11 11H12q-11 0-11-11V12Q1 1 12 1Z" fill="none" stroke="#b9b6ab" stroke-width="2"/><svg x="26" y="71" width="268" height="178" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">${picture}</svg><path d="M26 288h66M248 288h46" stroke="#b9b6ab" stroke-width="5" stroke-linecap="round"/>`;

const css = `
.light-table { box-sizing: border-box; width: min(680px, 94vw); padding: clamp(16px, 4vw, 34px); border: clamp(7px, 1.6vw, 12px) solid var(--slate); border-radius: 22px; background: #fffdf3; }
.light-table svg { display: block; width: 100%; }
.light-table li:nth-child(3n + 1) { rotate: -2deg; }
.light-table li:nth-child(4n + 2) { rotate: 1.6deg; }
.light-table li:nth-child(5n + 4) { rotate: 2.6deg; }
.light-table svg {
  transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .light-table button:hover svg {
    scale: 1.05;
  }
}
.light-table button:active svg {
  scale: 0.95;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .light-table svg {
    transition: none;
  }
}
`;

export const Demo = (props: object) => (
  <div className="light-table">
    <style>{css}</style>
    <Lightbox
      label="Holiday slides"
      {...props}
      pictures={holidays.map(([name, picture]) => ({ name, picture: <svg viewBox="0 0 320 320" role="img" aria-label={name} dangerouslySetInnerHTML={{ __html: mount(picture) }} /> }))}
    />
  </div>
);
