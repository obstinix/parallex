import { pointsIn } from '@/field/sample.ts';
import type { Shape } from './needles.ts';

const CELL = 2;
const TYPE = 300;
const LINE = 0.86;
const LONGEST = 1900;

function measure(mask: Uint8Array, width: number, height: number, count: number): Shape {
  let filled = 0;
  let [left, top, right, bottom] = [width, height, 0, 0];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!mask[y * width + x]) continue;
      filled++;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (!filled) return { ratio: 1, marks: [] };
  const spacing = Math.max(2.2, Math.sqrt((filled * CELL * CELL) / count / 0.866));
  const points = pointsIn(mask, width, height, { left: 0, top: 0, cell: CELL, spacing, hold: 1, rough: 0.5 });
  const tall = (bottom - top + 1) * CELL;
  const [middleX, middleY] = [((left + right + 1) / 2) * CELL, ((top + bottom + 1) / 2) * CELL];
  const marks = new Float32Array((points.length / 4) * 3);
  for (let i = 0; i < points.length / 4; i++) {
    marks[i * 3] = (points[i * 4]! - middleX) / tall;
    marks[i * 3 + 1] = (points[i * 4 + 1]! - middleY) / tall;
    marks[i * 3 + 2] = points[i * 4 + 2]!;
  }
  return { ratio: (right - left + 1) / (bottom - top + 1), marks };
}

function inLines(words: string[], widthOf: (text: string) => number) {
  let best = [words.join(' ')];
  const score = (lines: string[]) => Math.abs(Math.log(Math.max(...lines.map(widthOf)) / (lines.length * TYPE * LINE) / 2.7));
  for (let count = 2; count <= Math.min(4, words.length); count++) {
    const whole = widthOf(words.join(' '));
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
      const longer = line ? `${line} ${word}` : word;
      if (line && lines.length < count - 1 && widthOf(longer) > (whole / count) * 1.12) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    lines.push(line);
    if (score(lines) < score(best)) best = lines;
  }
  return best;
}

export function shapeOfWord(word: string, count: number): Shape {
  const family = getComputedStyle(document.body).fontFamily;
  const pen = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })!;
  const dress = (size: number) => {
    pen.font = `760 ${size}px ${family}`;
    pen.fontStretch = 'semi-condensed';
    pen.letterSpacing = `${-size * 0.035}px`;
  };
  dress(TYPE);
  const lines = inLines(word.trim().split(/\s+/), (text) => pen.measureText(text).width);
  const longest = Math.max(...lines.map((text) => pen.measureText(text).width));
  const size = TYPE * Math.min(1, LONGEST / longest);
  const width = Math.ceil((longest * (size / TYPE) + size * 0.3) / CELL);
  const height = Math.ceil((lines.length * size * LINE + size * 0.6) / CELL);
  pen.canvas.width = width;
  pen.canvas.height = height;
  pen.scale(1 / CELL, 1 / CELL);
  dress(size);
  lines.forEach((text, index) => pen.fillText(text, size * 0.1, size * (1 + index * LINE)));
  const { data } = pen.getImageData(0, 0, width, height);
  return measure(Uint8Array.from({ length: width * height }, (_, i) => (data[i * 4 + 3]! > 110 ? 1 : 0)), width, height, count);
}

function darkness(data: Uint8ClampedArray, size: number) {
  const levels = Uint8Array.from({ length: size }, (_, i) => Math.round(data[i * 4]! * 0.3 + data[i * 4 + 1]! * 0.59 + data[i * 4 + 2]! * 0.11));
  const histogram = new Float64Array(256);
  for (const level of levels) histogram[level]!++;
  const whole = histogram.reduce((sum, many, level) => sum + many * level, 0);
  let [low, lowSum, cut, best] = [0, 0, 127, 0];
  for (let level = 0; level < 256; level++) {
    low += histogram[level]!;
    lowSum += histogram[level]! * level;
    const high = size - low;
    if (!low || !high) continue;
    const between = low * high * (lowSum / low - (whole - lowSum) / high) ** 2;
    if (between > best) [best, cut] = [between, level];
  }
  return levels.map((level) => (level <= cut ? 1 : 0));
}

export async function shapeOfPicture(file: File, count: number): Promise<Shape> {
  const address = URL.createObjectURL(file);
  const picture = new Image();
  picture.src = address;
  try {
    await picture.decode();
  } finally {
    URL.revokeObjectURL(address);
  }
  const [wide, tall] = [picture.naturalWidth || 600, picture.naturalHeight || 600];
  const scale = 620 / Math.max(wide, tall);
  const [width, height] = [Math.ceil(wide * scale), Math.ceil(tall * scale)];
  const pen = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true })!;
  pen.drawImage(picture, 0, 0, width, height);
  const { data } = pen.getImageData(0, 0, width, height);
  const size = width * height;
  let clear = 0;
  for (let i = 0; i < size; i++) if (data[i * 4 + 3]! < 128) clear++;
  let mask = clear > size * 0.02 ? Uint8Array.from({ length: size }, (_, i) => (data[i * 4 + 3]! > 127 ? 1 : 0)) : darkness(data, size);
  const edge = Array.from({ length: width }, (_, x) => mask[x]! + mask[(height - 1) * width + x]!).reduce((sum, each) => sum + each, 0);
  if (edge > width * 1.3 && clear <= size * 0.02) mask = mask.map((each) => 1 - each) as Uint8Array<ArrayBuffer>;
  return measure(mask, width, height, count);
}
