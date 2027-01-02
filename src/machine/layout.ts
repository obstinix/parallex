export type PartId = 'umbrella' | 'tape-measure' | 'music-box' | 'pull-cord' | 'letter-scale' | 'wax-seal' | 'jack-in-the-box' | 'receipt-printer' | 'pocket';
export type Capsule = [x1: number, y1: number, x2: number, y2: number, r: number];
export type Spec = { id: PartId; x: number; y: number; wide: number; tall: number; size: number; atX: number; atY: number };
export type Stand = { open: boolean; tape: number; jack: boolean };
export type Layout = {
  width: number;
  height: number;
  marble: number;
  marbles: number;
  peg: number;
  gravity: number;
  rise: number;
  gap: number;
  top: number;
  liftX: number;
  liftIn: number;
  tape: number;
  rails: Capsule[];
  parts: Spec[];
};

const around: Record<PartId, readonly [left: number, top: number, right: number, bottom: number]> = {
  umbrella: [-141, -71, 135, 211],
  'tape-measure': [-360, -60, 57, 90],
  'music-box': [-137, -92, 137, 95],
  'pull-cord': [-92, -116, 78, 310],
  'letter-scale': [-92, -178, 94, 98],
  'wax-seal': [-130, -76, 127, 90],
  'jack-in-the-box': [-78, -231, 137, 105],
  'receipt-printer': [-114, -240, 120, 26],
  pocket: [-88, -66, 88, 66],
};

export const CM = 4.8;

export function solidOf(id: PartId, { open, tape, jack }: Stand): Capsule[] {
  if (id === 'umbrella') {
    return open
      ? [[-138, 67, -128, -17, 3], [-128, -17, -44, -64, 3], [-44, -64, 67, -45, 3], [67, -45, 133, 28, 3], [133, 28, 123, 109, 3]]
      : [[-8, -30, 6, 74, 13]];
  }
  if (id === 'tape-measure') {
    const shell: Capsule[] = [[-46, -38, 46, -38, 10], [-46, -38, -46, 40, 10], [46, -38, 46, 40, 10], [-46, 44, 46, 44, 10]];
    const far = -50 - tape * CM;
    return tape > 3 ? [...shell, [-56, 21, far, 21 + (tape * CM * 30) / 290, 2]] : shell;
  }
  if (id === 'music-box') return [[84, -62, -82, -54, 3]];
  if (id === 'wax-seal') return [[76, -52, 77, -52, 22]];
  if (id === 'jack-in-the-box') return jack ? [[12, -162, 133, -150, 4], [4, -206, 46, -206, 14]] : [[-78, -46, 80, -44, 4]];
  if (id === 'receipt-printer') return [[-90, -88, 92, -82, 4]];
  if (id === 'pocket') return [[-76, -50, -30, 58, 6], [76, -50, 30, 58, 6]];
  return [];
}

const place = (id: PartId, x: number, y: number, size: number): Spec => {
  const [left, top, right, bottom] = around[id];
  const [atX, atY] = [(-(left + right) / 2) * size, (-(top + bottom) / 2) * size];
  return { id, x: x - atX, y: y - atY, wide: (right - left) * size, tall: (bottom - top) * size, size, atX, atY };
};

export const wide: Layout = {
  width: 1440,
  height: 900,
  marble: 13,
  marbles: 14,
  peg: 36,
  gravity: 0.3,
  rise: 4.2,
  gap: 104,
  top: 92,
  liftX: 1396,
  liftIn: 1346,
  tape: 60,
  rails: [
    [-60, 792, 1352, 812, 4],
    [1422, 106, 1288, 122, 4],
  ],
  parts: [
    place('pull-cord', 134, 352, 1),
    place('umbrella', 1172, 262, 1.06),
    place('tape-measure', 918, 200, 1.04),
    place('music-box', 446, 396, 1.04),
    place('pocket', 712, 490, 1),
    place('letter-scale', 316, 700, 1.02),
    place('wax-seal', 622, 706, 1.04),
    place('jack-in-the-box', 884, 696, 1.02),
    place('receipt-printer', 1150, 776, 1.02),
  ],
};

const NARROW = 390;
const ROOMIEST = 240;

export function tall(room = 0): Layout {
  const e = Math.round(Math.min(ROOMIEST, Math.max(0, room)));
  const mix = (from: number, to: number) => from + ((to - from) * e) / ROOMIEST;
  return {
    width: NARROW + e,
    height: 844,
    marble: mix(9.5, 11),
    marbles: 8 + Math.round(e / 80),
    peg: 26,
    gravity: 0.24,
    rise: 3,
    gap: 92,
    top: 92,
    liftX: 368 + e,
    liftIn: 342 + e,
    tape: Math.round(mix(44, 58)),
    rails: [
      [-40, 724, 346 + e, 736, 4],
      [388 + e, 104, 318 + e, 113, 4],
    ],
    parts: [
      place('umbrella', mix(262, 440), mix(190, 176), mix(0.56, 0.78)),
      place('tape-measure', mix(282, 446), mix(360, 396), mix(0.66, 0.9)),
      place('pocket', mix(296, 488), mix(482, 526), mix(0.62, 0.72)),
      place('letter-scale', mix(84, 130), mix(658, 644), mix(0.72, 0.86)),
      place('wax-seal', mix(250, 420), mix(666, 660), mix(0.74, 0.78)),
    ],
  };
}

export const phone = tall();
export const tablet = tall(196);

export const layoutFor = (width: number, height: number) => (width / height < 0.9 ? tall((width / height) * 844 - NARROW) : wide);
