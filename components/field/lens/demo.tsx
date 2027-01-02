import { useState } from 'react';
import { Lens } from './react.tsx';

const shoal = [
  { x: 0.24, y: 0.27, size: 0.1, turn: 0.25 },
  { x: 0.74, y: 0.33, size: 0.125, turn: -0.35 },
  { x: 0.46, y: 0.76, size: 0.11, turn: 3.3 },
];

function drawFish(pen: CanvasRenderingContext2D, width: number, height: number) {
  const unit = Math.min(width, height, 560);
  for (const { x, y, size, turn } of shoal) {
    pen.setTransform(unit * size, 0, 0, unit * size, x * width, y * height);
    pen.rotate(turn);
    pen.lineWidth = 0.15;
    pen.lineCap = pen.lineJoin = 'round';
    pen.stroke(new Path2D('M-.62 .02C-.3-.5 .35-.52 .8-.02 .35 .48-.3 .46-.62 .02L-1.02-.34C-.94-.1-.94 .12-1.02 .36ZM.34-.24C.2-.06 .2 .06 .34 .22'));
    pen.beginPath();
    pen.arc(0.53, -0.08, 0.065, 0, 7);
    pen.fill();
  }
  pen.resetTransform();
}

const css = `
.pond { position: relative; width: 100%; height: 100vh; }
.pond p { position: absolute; bottom: 20px; left: 20px; margin: 0; padding: 8px 14px; border-radius: 10px; background: var(--background); font-weight: 600; pointer-events: none; }
`;

export function Demo(props: object) {
  const [seen, setSeen] = useState<number[]>([]);
  const look = (x: number, y: number) => {
    const found = shoal.findIndex((fish) => Math.hypot((fish.x - x) * innerWidth, (fish.y - y) * innerHeight) < 46);
    if (found >= 0) setSeen((now) => (now.includes(found) ? now : [...now, found]));
  };
  return (
    <div className="pond">
      <style>{css}</style>
      <Lens label="Lens" {...props} hidden={drawFish} onLook={look} />
      <p role="status">{seen.length === shoal.length ? 'All three. They were here the whole time' : `Three fish are under this sheet. Seen: ${seen.length}`}</p>
    </div>
  );
}
