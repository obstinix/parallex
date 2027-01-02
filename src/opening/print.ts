import { hem } from '@library/cloth/tearing-cloth/react.tsx';

export type Line = { text: string; x: number; base: number; width: number };
export type Lettering = { font: string; spacing: string; stretch: CanvasFontStretch; lines: Line[] };
export type Art = { width: number; height: number; ratio: number; ink: string; stitch: string; letters: Lettering[] };

export function drawArt(canvas: HTMLCanvasElement | OffscreenCanvas, art: Art) {
  const { width, height, ratio, ink, stitch, letters } = art;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const pen = canvas.getContext('2d') as CanvasRenderingContext2D;
  pen.scale(ratio, ratio);
  hem(pen, width, height, stitch);
  pen.fillStyle = ink;
  for (const { font, spacing, stretch, lines } of letters) {
    pen.font = font;
    pen.fontStretch = stretch;
    pen.letterSpacing = spacing;
    pen.textBaseline = 'alphabetic';
    for (const { text, x, base, width: wanted } of lines) {
      const now = pen.measureText(text).width;
      pen.save();
      pen.translate(x, base);
      pen.scale(now ? wanted / now : 1, 1);
      pen.fillText(text, 0, 0);
      pen.restore();
    }
  }
  return canvas;
}
