import { InvertingCursor } from './react.tsx';

const css = `
.door { width: 100%; height: 100vh; }
.door-side { box-sizing: border-box; display: grid; align-content: center; height: 100%; padding: 0 7vw; background: var(--card); color: var(--foreground); font-size: clamp(50px, min(15vw, 24vh), 190px); font-weight: 640; font-stretch: 80%; letter-spacing: -0.05em; line-height: 0.9; }
.door-side span:nth-child(2) { justify-self: end; }
.door-side[data-shut] { background: var(--foreground); color: var(--card); }
`;

export const Demo = (props: object) => (
  <div className="door">
    <style>{css}</style>
    <InvertingCursor
      label="Turn the sign round"
      {...props}
      front={
        <div className="door-side">
          <span>Open</span>
          <span>come in</span>
          <span>touch it</span>
        </div>
      }
      back={
        <div className="door-side" data-shut>
          <span>Shut</span>
          <span>stay out</span>
          <span>hands off</span>
        </div>
      }
    />
  </div>
);
