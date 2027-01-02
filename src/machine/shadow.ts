import type { Capsule } from './layout.ts';

type Pen = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export type Shade = { picture: OffscreenCanvas; room: number; scale: number };

const SHARP = 0.5;

export function shadeOf(wide: number, tall: number, blur: number, paint: (pen: Pen) => void): Shade {
  const room = blur * 2.4;
  const picture = new OffscreenCanvas(Math.ceil((wide + room * 2) * SHARP), Math.ceil((tall + room * 2) * SHARP));
  const pen = picture.getContext('2d')!;
  pen.scale(SHARP, SHARP);
  pen.translate(room + wide / 2 - 4000, room + tall / 2);
  pen.shadowColor = '#000';
  pen.shadowBlur = blur * 2 * SHARP;
  pen.shadowOffsetX = 4000 * SHARP;
  pen.fillStyle = pen.strokeStyle = '#000';
  pen.lineCap = 'round';
  paint(pen);
  return { picture, room, scale: 1 / SHARP };
}

export const capsules = (shapes: readonly Capsule[]) => (pen: Pen) => {
  for (const [x1, y1, x2, y2, r] of shapes) {
    pen.lineWidth = r * 2;
    pen.beginPath();
    pen.moveTo(x1, y1);
    pen.lineTo(x2, y2);
    pen.stroke();
  }
};

export function cast(pen: CanvasRenderingContext2D, shade: Shade, x: number, y: number, depth: number, size = 1) {
  const wide = shade.picture.width * shade.scale * size;
  const tall = shade.picture.height * shade.scale * size;
  pen.globalAlpha = depth;
  pen.drawImage(shade.picture, x - wide / 2, y - tall / 2, wide, tall);
  pen.globalAlpha = 1;
}
