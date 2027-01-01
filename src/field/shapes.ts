import { chance } from './maths.ts';
import { pointsIn } from './sample.ts';

export const FIXED = 1;
export const PAGED = 2;

type Box = { left: number; top: number; width: number; height: number };
export type Drawing = { solid?: string; line?: string; art?: string };

const CELL = 2;
const ROOM = 8;

export function barPoints(box: Box, size: number, hold: number) {
  const points = new Float32Array(size * 4);
  for (let i = 0; i < size; i++) {
    const along = (i + 0.5) / size;
    const edge = Math.min(along, 1 - along) * 2;
    const lift = (chance(i, 11) + chance(i, 12) - 1) * box.height * 0.5 * Math.min(1, edge * 5 + 0.35);
    points[i * 4] = box.left + along * box.width + (chance(i, 13) - 0.5) * 3;
    points[i * 4 + 1] = box.top + box.height / 2 + lift;
    points[i * 4 + 2] = (along - 0.5) * 0.5 + (chance(i, 14) - 0.5) * 0.7;
    points[i * 4 + 3] = hold;
  }
  return points;
}

export function drawnPoints(root: Element, drawing: Drawing, spacing: number, hold: number) {
  const box = root.getBoundingClientRect();
  const width = Math.ceil((box.width + ROOM * 2) / CELL);
  const height = Math.ceil((box.height + ROOM * 2) / CELL);
  const canvas = new OffscreenCanvas(width, height);
  const pen = canvas.getContext('2d', { willReadFrequently: true })!;
  pen.scale(1 / CELL, 1 / CELL);
  pen.translate(ROOM - box.left, ROOM - box.top);
  pen.lineWidth = 9;

  const each = (selector: string | undefined, paint: (element: Element) => void) => {
    if (selector) for (const element of root.querySelectorAll(selector)) paint(element);
  };
  each(drawing.line, (element) => pen.stroke(outlineOf(element)));
  each(drawing.solid, (element) => pen.fill(outlineOf(element)));
  each(drawing.art, (element) => paintArt(pen, element as SVGSVGElement));

  const { data } = pen.getImageData(0, 0, width, height);
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3]! > 127 ? 1 : 0;
  return pointsIn(mask, width, height, { left: box.left - ROOM, top: box.top - ROOM, cell: CELL, spacing, hold });
}

export function wordPoints(element: HTMLElement, spacing: number, hold: number, scroll = 0) {
  const box = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const size = Number.parseFloat(style.fontSize);
  const width = Math.ceil((box.width + ROOM * 2) / CELL);
  const height = Math.ceil((box.height + ROOM * 2) / CELL);
  const pen = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true })!;
  pen.scale(1 / CELL, 1 / CELL);
  pen.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
  pen.letterSpacing = style.letterSpacing;
  pen.fontStretch = 'semi-condensed';
  pen.textBaseline = 'alphabetic';
  const range = document.createRange();
  range.selectNodeContents(element);
  const line = range.getBoundingClientRect();
  const text = element.textContent ?? '';
  const metrics = pen.measureText(text);
  const ascent = metrics.fontBoundingBoxAscent;
  const baseline = line.top - box.top + (line.height - ascent - metrics.fontBoundingBoxDescent) / 2 + ascent;
  pen.translate(ROOM, ROOM + baseline);
  pen.scale(line.width / metrics.width, 1);
  pen.fillText(text, 0, 0);
  const { data } = pen.getImageData(0, 0, width, height);
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3]! > 110 ? 1 : 0;
  const points = pointsIn(mask, width, height, { left: box.left - ROOM, top: box.top - ROOM + scroll, cell: CELL, spacing, hold });
  return points;
}

function outlineOf(element: Element) {
  const box = element.getBoundingClientRect();
  const given = getComputedStyle(element).borderTopLeftRadius;
  const size = Number.parseFloat(given) || 0;
  const turn = turnOf(element);
  const width = turn ? (element as HTMLElement).offsetWidth : box.width;
  const height = turn ? (element as HTMLElement).offsetHeight : box.height;
  const radius = Math.min(given.endsWith('%') ? (size / 100) * width : size, width / 2, height / 2);
  const shape = new Path2D();
  shape.roundRect(-width / 2, -height / 2, width, height, radius);
  const placed = new Path2D();
  const middle = new DOMMatrix().translate(box.left + box.width / 2, box.top + box.height / 2).rotate(turn);
  placed.addPath(shape, middle);
  return placed;
}

function turnOf(element: Element) {
  let turn = 0;
  for (let at: Element | null = element, steps = 0; at && steps < 3; at = at.parentElement, steps++) {
    turn += Number.parseFloat(getComputedStyle(at).rotate) || 0;
  }
  return turn;
}

function paintArt(pen: OffscreenCanvasRenderingContext2D, art: SVGSVGElement) {
  const matrix = art.getScreenCTM();
  if (!matrix) return;
  pen.save();
  pen.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f);
  for (const path of art.querySelectorAll('path')) {
    const shape = new Path2D(path.getAttribute('d')!);
    pen.globalCompositeOperation = path.hasAttribute('data-cut') ? 'destination-out' : 'source-over';
    if (path.getAttribute('fill') !== 'none') pen.fill(shape);
    if (!path.hasAttribute('stroke')) continue;
    pen.lineWidth = Number(path.getAttribute('stroke-width'));
    pen.lineCap = (path.getAttribute('stroke-linecap') as CanvasLineCap | null) ?? 'butt';
    pen.stroke(shape);
  }
  pen.restore();
}
