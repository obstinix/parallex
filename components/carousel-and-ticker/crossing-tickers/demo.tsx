import { CrossingTickers } from './react.tsx';

const css = `
.paint { width: 100%; height: 100vh; font-size: clamp(38px, 9vw, 104px); font-weight: 640; font-stretch: 82%; letter-spacing: -0.04em; }
`;

export const Demo = (props: object) => (
  <div className="paint">
    <style>{css}</style>
    <CrossingTickers label="Wet paint. We know, because Tomas touched it. Arrow keys pull the tape" {...props} under="Wet paint" over="Tomas touched it" />
  </div>
);
