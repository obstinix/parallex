import { ExplodedView, type Maker, type Spot } from './react.tsx';

const parts: [string, string][] = [
  ['Bezel', 'screws on, holds the glass'],
  ['Lens', 'glass, 2 mm'],
  ['Reflector', 'pressed steel, silvered'],
  ['Bulb', '2.4 volts, 0.7 amps'],
  ['Body', 'drawn brass, chromed'],
  ['Battery', 'size D, made in Leeds'],
  ['Battery', 'the same again'],
  ['Spring', 'closes the circuit'],
  ['Tail cap', 'with a ring to hang it by'],
];

function torch(make: Maker) {
  const chrome = { colour: '#dfe3e8', shine: 0.94, smooth: true };
  const brass = { colour: '#d3a655', shine: 0.85, smooth: true };
  const wrap = { colour: '#a8522c', shine: 0.14, smooth: true };
  const round = 72;
  make.part();
  make.turned([[0.42, 1.06], [0.47, 1.06], [0.5, 1.12]], round, chrome);
  make.turned([[0.5, 1.12], [0.5, 1.36]], round, { ...chrome, knurl: 0.014, smooth: false });
  make.turned([[0.5, 1.36], [0.48, 1.47], [0.43, 1.52], [0.38, 1.52], [0.38, 1.4], [0.42, 1.34], [0.42, 1.06]], round, chrome);
  make.turned([[0.38, 1.5, '#e3b65c', 0.55], [0.72, 2.5, '#e3b65c', 0.2], [1.2, 4, '#e3b65c', 0]], 64, { colour: '#e3b65c', kind: 'lamp' });
  make.part();
  make.turned([[0, 1.36], [0.4, 1.36], [0.4, 1.4], [0, 1.43]], round, { colour: '#bcd3e0', shine: 0.9, smooth: true, alpha: 0.24 });
  make.part();
  make.turned([[0.12, 0.98], [0.2, 1.02], [0.29, 1.12], [0.35, 1.24], [0.39, 1.35], [0.41, 1.35], [0.37, 1.35], [0.335, 1.24], [0.275, 1.13], [0.19, 1.04], [0.1, 1]], round, { ...chrome, colour: '#f1f3f5' });
  make.part();
  make.turned([[0, 0.8], [0.07, 0.8], [0.09, 0.85], [0.09, 0.98], [0.13, 0.99], [0.13, 1.02], [0.06, 1.03]], 36, brass);
  make.turned([[0.055, 1.03], [0.1, 1.1], [0.115, 1.18], [0.09, 1.25], [0, 1.28]], 36, { colour: '#f4e3b6', shine: 0.7, smooth: true });
  make.part();
  make.turned([[0.25, -1.6], [0.305, -1.6], [0.305, -1.2]], round, chrome);
  make.turned([[0.318, -1.2], [0.318, 0.05]], round, { ...chrome, colour: '#3b4048', shine: 0.5, knurl: 0.02, smooth: false });
  make.turned([[0.305, -1.2], [0.318, -1.2]], round, chrome);
  make.turned([[0.318, 0.05], [0.305, 0.05], [0.305, 0.6], [0.34, 0.72], [0.42, 0.9], [0.43, 1.05], [0.39, 1.05], [0.25, 0.7], [0.25, -1.6]], round, chrome);
  make.tube([[0.3, 0.2, 0], [0.3, 0.46, 0]], [0.1, 0.045], 8, { colour: '#1b1d21', shine: 0.2 });
  for (const foot of [-0.28, -1.36]) {
    make.part();
    make.turned([[0, foot], [0.2, foot], [0.235, foot + 0.02]], 48, chrome);
    make.turned([[0.235, foot + 0.02], [0.235, foot + 0.7]], 48, { ...wrap, colour: '#23262b' });
    make.turned([[0.236, foot + 0.7], [0.236, foot + 0.98], [0.2, foot + 1]], 48, wrap);
    make.turned([[0.2, foot + 1], [0.08, foot + 1], [0.08, foot + 1.06], [0, foot + 1.06]], 48, brass);
  }
  make.part();
  make.tube(
    Array.from({ length: 121 }, (_, i): Spot => {
      const turn = (i / 120) * 5.5 * 2 * Math.PI;
      const wide = 0.2 - (i / 120) * 0.06;
      return [Math.cos(turn) * wide, -1.66 + (i / 120) * 0.3, Math.sin(turn) * wide];
    }),
    [0.014, 0.014],
    6,
    chrome,
    [0, 1, 0],
  );
  make.part();
  make.turned([[0, -1.84], [0.2, -1.84], [0.29, -1.79], [0.315, -1.74]], round, chrome);
  make.turned([[0.325, -1.74], [0.325, -1.5]], round, { ...chrome, knurl: 0.014, smooth: false });
  make.turned([[0.325, -1.5], [0.26, -1.5], [0.26, -1.68], [0, -1.68]], round, chrome);
  make.tube(
    Array.from({ length: 25 }, (_, i): Spot => [Math.cos((i / 24) * Math.PI) * 0.1, -1.83 - Math.sin((i / 24) * Math.PI) * 0.13, 0]),
    [0.016, 0.016],
    8,
    chrome,
  );
}

export const Demo = (props: object) => (
  <div style={{ width: '100%', height: '100vh' }}>
    <ExplodedView label="Take the torch apart" {...props} model={torch} parts={parts} />
  </div>
);
