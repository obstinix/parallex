import { Dial } from './react.tsx';

const css = `
.oven { display: grid; gap: 4px; }
.oven b { font-size: 46px; font-weight: 600; font-stretch: 86%; letter-spacing: -0.035em; line-height: 1; }
.oven span { font-size: 17px; }
`;

const colourAt = (degrees: number) => {
  if (degrees < 225) return 'Still bright';
  if (degrees < 245) return 'Straw';
  if (degrees < 265) return 'Bronze';
  if (degrees < 285) return 'Plum';
  return degrees < 305 ? 'Peacock' : 'Pale blue';
};

export const Demo = (props: object) => (
  <>
    <style>{css}</style>
    <Dial label="Tempering oven" min={200} max={330} defaultValue={236} format={(value) => `${value} °C`} {...props}>
      {(value) => (
        <span className="oven">
          <b>{value}°</b>
          <span>{colourAt(value)}</span>
        </span>
      )}
    </Dial>
  </>
);
