import { SplitAndSettle } from './react.tsx';

const lines = ['Type is heavy', 'Mind your toes', 'Lift with a friend', 'Wash your hands'];

const css = `
.stick { width: min(900px, 90vw); border-bottom: 5px solid var(--foreground); font-size: clamp(38px, 11vw, 124px); font-weight: 640; font-stretch: 80%; letter-spacing: -0.045em; line-height: 1; }
.stick .settle { width: 100%; padding-top: 0.5em; }
`;

export const Demo = (props: object) => (
  <div className="stick">
    <style>{css}</style>
    <SplitAndSettle {...props} lines={lines} />
  </div>
);
