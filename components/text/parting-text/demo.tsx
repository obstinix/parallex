import { PartingText } from './react.tsx';

const css = `
.log { width: min(660px, 66vw); margin: 0; font-size: clamp(19px, 2.9vw, 28px); font-weight: 480; letter-spacing: -0.015em; line-height: 1.42; }
`;

const entry =
  'When fog comes in off the Skerrow bank I light the lamp an hour early and keep the kettle on. Ships do not see the tower then. They see a softness where the tower should be, and steer by that. In nineteen years I have not met one person whose life I saved. They must be out there in some number, complaining about the weather.';

export const Demo = (props: object) => (
  <p className="log">
    <style>{css}</style>
    <PartingText {...props} text={entry} />
  </p>
);
