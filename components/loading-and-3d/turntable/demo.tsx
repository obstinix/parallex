import { type Maker, Turntable } from './react.tsx';

function moka(make: Maker) {
  const steel = { colour: '#dfe2e5', shine: 0.9 };
  const bakelite = { colour: '#1b1d21', shine: 0.16 };
  make.turned([[0, 0], [0.98, 0, '#6d90cb'], [1.01, 0.05, '#6d90cb'], [0.98, 0.17, '#a577a3'], [0.95, 0.3, '#c68f68'], [0.91, 0.46, '#e0c68d'], [0.86, 0.7], [0.79, 1]], 8, steel);
  make.turned([[0.77, 1], [0.87, 1.03], [0.87, 1.19], [0.8, 1.22], [0.5, 1.22]], 72, { ...steel, smooth: true });
  make.turned([[0.73, 1.2], [0.73, 1.28], [0.96, 2.36], [0.98, 2.42]], 8, steel);
  make.turned([[0.98, 2.42], [1.02, 2.44], [1.02, 2.49], [0.64, 2.66], [0.2, 2.75], [0, 2.76]], 8, steel);
  make.turned([[0.09, 2.74], [0.09, 2.84], [0.17, 2.88], [0.21, 2.96], [0.19, 3.05], [0.1, 3.11], [0, 3.12]], 8, bakelite);
  make.tube([[0.84, 2.3, 0], [1.24, 2.4, 0], [1.58, 2.32, 0], [1.68, 2.1, 0], [1.66, 1.72, 0], [1.56, 1.34, 0], [1.5, 1.06, 0]], [0.1, 0.12], 4, bakelite);
  make.tube([[-0.84, 0.52, 0], [-1, 0.54, 0]], [0.09, 0.09], 6, { colour: '#c9a25a', shine: 0.85 });
  make.face([[-0.88, 2.42, 0.34], [-1.36, 2.5, 0], [-0.78, 1.72, 0]], steel);
  make.face([[-0.88, 2.42, -0.34], [-0.78, 1.72, 0], [-1.36, 2.5, 0]], steel);
  make.face([[-0.88, 2.425, 0.34], [-0.88, 2.425, -0.34], [-1.36, 2.5, 0]], { colour: '#3c4148', shine: 0.5 });
}

export const Demo = (props: object) => (
  <div style={{ width: '100%', height: '100vh' }}>
    <Turntable label="Turn the coffee pot" {...props} model={moka} />
  </div>
);
