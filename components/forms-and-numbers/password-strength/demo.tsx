import { PasswordStrength } from './react.tsx';

const ewe = '<path d="M40 74v34M56 78v30M92 78v30M108 74v34" stroke="#57505c" stroke-width="8" stroke-linecap="round"/><path d="M18 56q-6-24 18-28 6-20 28-12 16-14 32 2 24-4 26 20 14 16-4 30-10 16-28 8-16 10-32 0-32 6-40-20Z" fill="#fbfaf6" stroke="#57505c" stroke-width="3"/><path d="M110 18q24-10 36 8 2 20-12 30-22 2-26-16Z" fill="#57505c"/><path d="M114 22q-18-4-20 8 10 8 22 2ZM140 20q14-10 22-2-4 12-18 10Z" fill="#57505c"/><circle cx="125" cy="31" r="3.4" fill="#fbfaf6"/><circle cx="139" cy="32" r="3.4" fill="#fbfaf6"/>';

const css = `
.garden-wall { position: relative; width: min(480px, 88vw); }
.garden-wall > svg { position: absolute; top: 88px; left: 27%; width: 210px; height: 142px; }
.garden-wall .wall { position: relative; }
`;

export const Demo = (props: object) => (
  <div className="garden-wall">
    <style>{css}</style>
    <svg viewBox="0 0 166 112" role="img" aria-label="A sheep behind the wall" dangerouslySetInnerHTML={{ __html: ewe }} />
    <PasswordStrength label="A password for the garden" {...props} />
  </div>
);
