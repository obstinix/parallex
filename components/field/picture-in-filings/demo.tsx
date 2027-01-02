import { type Light, PictureInFilings } from './react.tsx';

const shade = (nx: number, ny: number, light: Light) => {
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  const lit = Math.max(0, nx * light.x + ny * light.y + nz * light.z);
  return 1 - (0.06 + 0.94 * lit) + 0.12 * (1 - nz) ** 3;
};

const shadow = (x: number, y: number, light: Light, floor: number, wide: number) => {
  if (y < floor - 0.06) return 0;
  const [dx, dy] = [(x + light.x * 0.55) / (wide * 1.5), (y - floor) / 0.1];
  return 0.62 * Math.exp(-(dx * dx + dy * dy) * 1.3);
};

const profile = [-0.12, 0, 0.135, 0.172, 0.19, 0.235, 0.325, 0.42, 0.475, 0.475, 0.41, 0.16, -0.3];

const pear = (x: number, y: number, light: Light) => {
  const t = (y + 0.56) / 1.16;
  if (Math.hypot(x - 0.03 - (y + 0.7) * -0.25, 0) < 0.022 && y > -0.84 && y < -0.5) return 1;
  if (t < 0 || t > 1) return shadow(x, y, light, 0.6, 0.42);
  const wide = (at: number) => {
    const place = Math.min(9.999, Math.max(0, at) * 10);
    const [a, b, c, d] = [-1, 0, 1, 2].map((step) => profile[Math.floor(place) + 1 + step]!) as [number, number, number, number];
    const s = place % 1;
    return b + (s * (c - a + s * (2 * a - 5 * b + 4 * c - d + s * (3 * (b - c) + d - a)))) / 2;
  };
  const half = wide(t);
  if (Math.abs(x) > half) return shadow(x, y, light, 0.6, 0.42);
  const slope = (wide(t + 0.01) - wide(t - 0.01)) / (0.02 * 1.16);
  const side = x / half;
  const long = Math.hypot(1, slope);
  return shade(side / long, -slope / long, light);
};

const craters = [[-0.28, -0.3, 0.17], [0.24, -0.16, 0.11], [0.05, 0.3, 0.22], [-0.4, 0.14, 0.09], [0.42, 0.24, 0.08], [0.1, -0.5, 0.08], [-0.12, 0.02, 0.07], [-0.22, 0.54, 0.08]] as const;

const moon = (x: number, y: number, light: Light) => {
  const size = 0.78;
  let [nx, ny] = [x / size, y / size];
  if (nx * nx + ny * ny > 1) return 0;
  let worn = 0;
  for (const [cx, cy, r] of craters) {
    const [dx, dy] = [nx - cx, ny - cy];
    const far = Math.hypot(dx, dy) / r;
    if (far > 1.25) continue;
    const tilt = far < 1 ? -far * 0.75 : (1.25 - far) * 2.4;
    nx += (dx / r) * tilt * 0.6;
    ny += (dy / r) * tilt * 0.6;
    worn = far < 0.9 ? 0.1 : worn;
  }
  const long = Math.max(1, Math.hypot(nx, ny));
  return shade(nx / long, ny / long, light) + worn;
};

const pictures = [
  { name: 'The pear', tone: pear },
  { name: 'The moon', tone: moon },
];

export const Demo = (props: object) => (
  <div style={{ width: '100%', height: '100vh' }}>
    <PictureInFilings {...props} pictures={pictures} />
  </div>
);
