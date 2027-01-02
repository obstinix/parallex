import { HeatEdge } from './react.tsx';

const css = `
.forge { display: grid; justify-items: start; gap: 18px; }
.forge-main.heat-edge { min-height: 112px; padding: 0 54px; font-size: clamp(30px, 6vw, 46px); font-weight: 620; font-stretch: 86%; letter-spacing: -0.035em; }
.forge-rest { display: flex; gap: 14px; margin-left: 26px; }
`;

export const Demo = (props: object) => (
  <div className="forge">
    <style>{css}</style>
    <HeatEdge {...props} className="forge-main">Light the forge</HeatEdge>
    <div className="forge-rest">
      <HeatEdge {...props}>Add coke</HeatEdge>
      <HeatEdge {...props}>Bank it</HeatEdge>
    </div>
  </div>
);
