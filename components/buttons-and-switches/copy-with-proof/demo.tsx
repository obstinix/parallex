import { CopyWithProof } from './react.tsx';

const css = `
.wifi { width: min(560px, 90vw); }
.wifi h2 { margin: 0 0 22px; font-size: clamp(42px, 9vw, 76px); font-weight: 640; font-stretch: 80%; letter-spacing: -0.05em; line-height: 0.9; }
.wifi .carbon { margin-bottom: 92px; font-size: clamp(21px, 4.6vw, 31px); font-weight: 620; letter-spacing: -0.02em; line-height: 1.15; }
`;

export const Demo = (props: object) => (
  <div className="wifi">
    <style>{css}</style>
    <h2>
      The password
      <br />
      is on the wall
    </h2>
    <CopyWithProof text="ask-piet-not-me-42" {...props} />
  </div>
);
