import { HighlightByReading } from './react.tsx';

const text =
  'Wind the clock on Sunday, before breakfast, fourteen turns and no more. Do not set it by the wireless. If it stops, wait a minute before you touch it. Clocks sometimes only want to be left alone.';

const css = `
.winding { width: min(600px, 86vw); font-size: clamp(21px, 3.3vw, 31px); font-weight: 480; letter-spacing: -0.018em; line-height: 1.5; }
`;

export const Demo = (props: object) => (
  <div className="winding">
    <style>{css}</style>
    <HighlightByReading {...props} text={text} />
  </div>
);
