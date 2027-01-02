export type PartId = 'switch' | 'volume' | 'bell' | 'tabs' | 'dial' | 'progress' | 'send' | 'pocket' | 'count' | 'check' | 'rating' | 'toast';
export type Capsule = [x1: number, y1: number, x2: number, y2: number, r: number];
export type Spec = {
  id: PartId;
  x: number;
  y: number;
  wide: number;
  tall: number;
  tilt: number;
  solid: Capsule[];
  bounce?: number;
};
export type Layout = {
  width: number;
  height: number;
  marble: number;
  marbles: number;
  peg: number;
  gravity: number;
  flight: number;
  rise: number;
  gap: number;
  top: number;
  liftX: number;
  liftIn: number;
  rails: Capsule[];
  parts: Spec[];
};

const radians = (degrees: number) => (degrees * Math.PI) / 180;

export function turned([x1, y1, x2, y2, r]: Capsule, tilt: number): Capsule {
  const [c, s] = [Math.cos(radians(tilt)), Math.sin(radians(tilt))];
  return [x1 * c - y1 * s, x1 * s + y1 * c, x2 * c - y2 * s, x2 * s + y2 * c, r];
}

const pill = (wide: number, tall: number): Capsule => [-(wide - tall) / 2, 0, (wide - tall) / 2, 0, tall / 2];
const ball = (x: number, y: number, r: number): Capsule => [x, y, x + 0.01, y, r];

const box = (wide: number, tall: number, r: number): Capsule[] => {
  const [x, y] = [wide / 2 - r, tall / 2 - r];
  return [
    [-x, -y, x, -y, r],
    [-x, -y, -x, y, r],
    [x, -y, x, y, r],
    [-x, y, x, y, r],
  ];
};

const spec = (id: PartId, x: number, y: number, wide: number, tall: number, tilt: number, solid: Capsule[], bounce?: number): Spec => ({
  id,
  x,
  y,
  wide,
  tall,
  tilt,
  solid: solid.map((each) => turned(each, tilt)),
  ...(bounce !== undefined && { bounce }),
});

export const starsAt = (number: number, pace: number, drop: number) =>
  Array.from({ length: number }, (_, index): [number, number] => [(index - (number - 1) / 2) * pace, (index - (number - 1) / 2) * drop]);

export const wide: Layout = {
  width: 1440,
  height: 900,
  marble: 13,
  marbles: 15,
  peg: 36,
  gravity: 0.3,
  flight: 90,
  rise: 4.2,
  gap: 96,
  top: 92,
  liftX: 1396,
  liftIn: 1346,
  rails: [
    [-60, 792, 1352, 812, 4],
    [1422, 106, 1288, 122, 4],
  ],
  parts: [
    spec('switch', 1218, 178, 176, 84, -7, [pill(176, 84)]),
    spec('bell', 846, 164, 84, 132, 0, []),
    spec('volume', 904, 264, 480, 46, -5.5, [pill(480, 46)]),
    spec('tabs', 458, 430, 430, 214, -4, [[-196, -103, 196, -103, 4], ...box(430, 176, 16).map(([a, b, c, d, r]): Capsule => [a, b + 19, c, d + 19, r])]),
    spec('dial', 114, 566, 132, 132, 0, [ball(0, 0, 66)], 0.45),
    spec('progress', 356, 706, 396, 128, 3.6, [[-192, -58, 192, -58, 6]]),
    spec('send', 636, 728, 150, 62, 0, [pill(150, 62)]),
    spec('pocket', 934, 430, 176, 132, 0, [
      [-76, -50, -30, 58, 6],
      [76, -50, 30, 58, 6],
    ]),
    spec('count', 934, 556, 196, 92, 0, []),
    spec('check', 950, 664, 240, 58, 5, [[-112, -23, 112, -23, 6]]),
    spec('rating', 1184, 722, 236, 112, 0, starsAt(5, 44, 12).map(([x, y]) => ball(x, y, 22)), 0.36),
    spec('toast', 1204, 500, 232, 230, 0, [[-92, 32, -20, 8, 10], [-20, 8, 92, 32, 10], [-92, 32, -92, 104, 10], [92, 32, 92, 104, 10]]),
  ],
};

const NARROW = 390;
const ROOMIEST = 240;

export function tall(room = 0): Layout {
  const e = Math.round(Math.min(ROOMIEST, Math.max(0, room)));
  const far = Math.round(e * 0.78);
  return {
    width: NARROW + e,
    height: 844,
    marble: 9.5,
    marbles: 9 + Math.round(e / 60),
    peg: 26,
    gravity: 0.24,
    flight: 78,
    rise: 3,
    gap: 84,
    top: 92,
    liftX: 368 + e,
    liftIn: 342 + e,
    rails: [
      [-40, 724, 346 + e, 736, 4],
      [388 + e, 104, 322 + e, 112, 4],
      [338 + e, 560, 126, 584 + e * 0.06, 4],
    ],
    parts: [
      spec('switch', 262 + e, 158, 118, 56, -7, [pill(118, 56)]),
      spec('volume', 214 + e / 2, 238, 244 + e, 30, -6 + e * 0.008, [pill(244 + e, 30)]),
      spec('dial', 50, 352, 84, 84, 0, [ball(0, 0, 42)], 0.2),
      spec('progress', 104 + far / 2, 470, 168 + far, 84, 4 - e * 0.006, [[-80 - far / 2, -38, 80 + far / 2, -38, 5]]),
      spec('send', 228 + far, 522, 104, 46, 0, [pill(104, 46)]),
      spec('pocket', 294 + e, 332, 108, 88, 0, [
        [-47, -32, -18, 38, 5],
        [47, -32, 18, 38, 5],
      ]),
      spec('count', 294 + e, 416, 108, 56, 0, []),
      spec('rating', 156, 652, 176, 76, 0, starsAt(5, 33, 8).map(([x, y]) => ball(x, y, 15.5)), 0.36),
    ],
  };
}

export const phone = tall();
export const tablet = tall(196);

export const layoutFor = (width: number, height: number) => (width / height < 0.9 ? tall((width / height) * 844 - NARROW) : wide);
