import { Wake } from './react.tsx';

const css = `
.strait { width: 100%; height: 100vh; }
.strait svg { display: block; overflow: visible; }
`;

export const Demo = (props: object) => (
  <div className="strait">
    <style>{css}</style>
    <Wake
      label="The Skerrow ferry"
      {...props}
      boat={
        <svg viewBox="-30 -12 60 24" width="60" height="24" aria-hidden="true">
          <path d="M29 0C18 10 4 11-26 9q-3-9 0-18C4-11 18-10 29 0Z" fill="var(--foreground)" />
          <path d="M-20-5h17v10h-17ZM2-4h9v8H2Z" fill="var(--background)" />
        </svg>
      }
    />
  </div>
);
