import { closeSharedSides, type Ground } from './maths.ts';

type Box = { left: number; top: number; width: number; height: number };

const LINE_TRIM_TOP = 0.16;
const LINE_TRIM_BOTTOM = 0.1;
const RAG = 90;
const BLEED = 46;

const openings = new WeakMap<Element, number>();
const lineCache = new WeakMap<Element, { width: number; height: number; lines: Box[] }>();

export const setOpening = (element: Element, value: number) => openings.set(element, value);

export function forgetLines(elements: Iterable<Element>) {
  for (const element of elements) lineCache.delete(element);
}

function linesOf(element: Element, box: DOMRect) {
  const known = lineCache.get(element);
  if (known && known.width === box.width && known.height === box.height) return known.lines;
  const lines: Box[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    if (!walker.currentNode.textContent?.trim()) continue;
    range.selectNodeContents(walker.currentNode);
    for (const rect of range.getClientRects()) {
      const left = rect.left - box.left;
      const top = rect.top - box.top;
      const last = lines.at(-1);
      if (last && Math.abs(last.top + last.height / 2 - top - rect.height / 2) < rect.height / 2) {
        const right = Math.max(last.left + last.width, left + rect.width);
        last.left = Math.min(last.left, left);
        last.width = right - last.left;
      } else lines.push({ left, top, width: rect.width, height: rect.height });
    }
  }
  evenRag(lines);
  lineCache.set(element, { width: box.width, height: box.height, lines });
  return lines;
}

function evenRag(lines: Box[]) {
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < lines.length; i++) {
      const above = lines[i - 1]!;
      const below = lines[i]!;
      const widest = Math.max(above.width, below.width);
      if (Math.abs(above.width - below.width) < RAG) above.width = below.width = widest;
    }
  }
}

const visible = (box: Box, width: number, height: number) =>
  box.width > 0 &&
  box.height > 0 &&
  box.left < width + 80 &&
  box.left + box.width > -80 &&
  box.top < height + 80 &&
  box.top + box.height > -80;

function bleed(ground: Ground, width: number, height: number) {
  const left = ground.x - ground.halfWidth;
  const right = ground.x + ground.halfWidth;
  const top = ground.y - ground.halfHeight;
  const bottom = ground.y + ground.halfHeight;
  const newLeft = left < BLEED ? Math.min(left, -60) : left;
  const newRight = right > width - BLEED ? Math.max(right, width + 60) : right;
  const newTop = top < BLEED / 2 ? Math.min(top, -60) : top;
  const newBottom = bottom > height - BLEED / 2 ? Math.max(bottom, height + 60) : bottom;
  ground.x = (newLeft + newRight) / 2;
  ground.y = (newTop + newBottom) / 2;
  ground.halfWidth = (newRight - newLeft) / 2;
  ground.halfHeight = (newBottom - newTop) / 2;
}

const toGround = (box: Box, pad: number, radius: number, pile: number, opening: number): Ground => ({
  x: box.left + box.width / 2,
  y: box.top + box.height / 2,
  halfWidth: (box.width / 2) * opening + pad * Math.min(1, opening * 4),
  halfHeight: (box.height / 2) * opening + pad * Math.min(1, opening * 4),
  radius,
  pile: pile * opening,
  topClosed: false,
  bottomClosed: false,
});

export function readGround(elements: Iterable<HTMLElement>, width: number, height: number) {
  const grounds: Ground[] = [];
  for (const element of elements) {
    const opening = openings.get(element) ?? 1;
    if (opening < 0.02) continue;
    const box = element.getBoundingClientRect();
    if (!visible(box, width, height)) continue;
    const lined = element.dataset.clearText;
    if (lined !== undefined) {
      const pad = Number(lined) || 0;
      const lines = linesOf(element, box).map((line) => {
        const top = line.height * LINE_TRIM_TOP;
        const bottom = line.height * LINE_TRIM_BOTTOM;
        return toGround(
          { left: box.left + line.left, top: box.top + line.top + top, width: line.width, height: line.height - top - bottom },
          pad,
          pad,
          26,
          opening,
        );
      });
      grounds.push(...lines);
      continue;
    }
    const pad = Number(element.dataset.clear) || 0;
    const radius = Number(element.dataset.clearRadius ?? 10) + pad;
    grounds.push(toGround(box, pad, radius, Number(element.dataset.clearPile ?? 26), opening));
  }
  for (const ground of grounds) bleed(ground, width, height);
  return closeSharedSides(grounds);
}
