import { Filings } from './react.tsx';

const poles = [
  { x: 0.28, y: 0.4, north: true },
  { x: 0.68, y: 0.3, north: false },
  { x: 0.56, y: 0.76, north: true },
];

export const Demo = (props: { label: string; height: string }) => <Filings {...props} poles={poles} />;
