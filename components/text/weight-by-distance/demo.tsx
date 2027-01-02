import { WeightByDistance } from './react.tsx';

const css = `
.weight-demo { margin: 0; font-size: clamp(52px, 15.5vw, 176px); }
`;

export const Demo = (props: object) => (
  <h1 className="weight-demo">
    <style>{css}</style>
    <WeightByDistance {...props} text={'Heavier\nthe nearer\nyou come'} />
  </h1>
);
