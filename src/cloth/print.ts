export type Line = { text: string; x: number; base: number; width: number };
export type Lettering = { font: string; spacing: string; stretch: CanvasFontStretch; lines: Line[] };
export type Art = { width: number; height: number; ratio: number; ink: string; stitch: string; dark: string; letters: Lettering[] };

const ROWS = [17, 23.5];
const DASH = 10;
const GAP = 4.6;

function topstitch(pen: CanvasRenderingContext2D, { width, height, stitch, dark, ink }: Art) {
  for (const inset of ROWS) {
    const sides = [
      [inset, inset, width - inset, inset],
      [width - inset, inset, width - inset, height - inset],
      [width - inset, height - inset, inset, height - inset],
      [inset, height - inset, inset, inset],
    ] as const;
    for (const [ax, ay, bx, by] of sides) {
      const long = Math.hypot(bx - ax, by - ay);
      const number = Math.round(long / (DASH + GAP));
      const pace = long / number;
      const [dx, dy] = [(bx - ax) / long, (by - ay) / long];
      for (let n = 0; n < number; n++) {
        const from = n * pace + GAP / 2;
        const to = (n + 1) * pace - GAP / 2;
        const line = (shift: number, wide: number, colour: string, alpha: number) => {
          pen.globalAlpha = alpha;
          pen.strokeStyle = colour;
          pen.lineWidth = wide;
          pen.beginPath();
          pen.moveTo(ax + dx * from, ay + dy * from + shift);
          pen.lineTo(ax + dx * to, ay + dy * to + shift);
          pen.stroke();
        };
        line(1.5, 3, dark, 0.4);
        line(0, 2.7, stitch, 1);
        line(-0.7, 0.9, ink, 0.3);
      }
    }
  }
  pen.globalAlpha = 1;
}

export function drawArt(canvas: HTMLCanvasElement | OffscreenCanvas, art: Art) {
  const { width, height, ratio, ink, letters } = art;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const pen = canvas.getContext('2d') as CanvasRenderingContext2D;
  pen.scale(ratio, ratio);
  pen.lineCap = 'round';
  topstitch(pen, art);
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
