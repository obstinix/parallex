import { TrailWithMass } from './react.tsx';

const css = `
.sky { width: 100%; height: 100vh; }
.sky .sail { fill: var(--foreground); stroke: none; }
.sky .sail + .sail { fill: var(--bronze); }
.sky .spar { stroke: var(--background); stroke-width: 2; }
.sky .bow { fill: var(--bronze); stroke: none; }
.sky .trail-link:nth-child(odd) .bow { fill: var(--foreground); }
`;

export const Demo = (props: object) => (
  <div className="sky">
    <style>{css}</style>
    <TrailWithMass
      label="Kite"
      {...props}
      head={
        <svg viewBox="-60 -80 120 176" width="120" height="176" aria-hidden="true">
          <path d="M0-76L54-18 0 80-54-18Z" className="sail" />
          <path d="M0-76L54-18H0ZM0 80L-54-18H0Z" className="sail" />
          <path d="M0-76V80M-54-18H54" className="spar" />
        </svg>
      }
      link={
        <svg viewBox="-18 -10 36 20" width="36" height="20" aria-hidden="true">
          <path d="M0 0L-16-9V9ZM0 0L16-9V9Z" className="bow" />
        </svg>
      }
    />
  </div>
);
