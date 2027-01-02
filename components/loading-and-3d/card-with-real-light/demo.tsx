import { CardWithRealLight } from './react.tsx';

function award(brush: CanvasRenderingContext2D, layer: 'relief' | 'foil', width: number, height: number) {
  const u = height / 100;
  const family = brush.font.slice(brush.font.indexOf('px ') + 3);
  const frame = (inset: number, line: number) => {
    brush.lineWidth = line * u;
    brush.beginPath();
    brush.roundRect(inset * u, inset * u, width - inset * 2 * u, height - inset * 2 * u, 3 * u);
    brush.stroke();
  };
  if (layer === 'relief') frame(5, 0.9);
  frame(7.4, 0.5);
  const write = (text: string, size: number, weight: number, y: number) => {
    brush.font = `${weight} ${size * u}px ${family}`;
    brush.fontStretch = 'semi-condensed';
    brush.letterSpacing = `${(-size * 0.035 * u).toFixed(2)}px`;
    brush.textAlign = 'left';
    brush.fillText(text, 14 * u, y * u);
  };
  write('Second', 25, 700, 36);
  write('prize', 25, 700, 57);
  write('for lying down', 9, 620, 74);
  if (layer === 'relief') write('Harlow Point, 2026', 6, 620, 86);
  const [cx, cy, r] = [width - 36 * u, 47 * u, 24 * u];
  brush.save();
  brush.translate(cx, cy);
  if (layer === 'relief') {
    brush.beginPath();
    for (let i = 0; i < 48; i++) {
      const far = i % 2 ? r * 1.06 : r * 0.96;
      brush.lineTo(Math.cos((i / 48) * 2 * Math.PI) * far, Math.sin((i / 48) * 2 * Math.PI) * far);
    }
    brush.closePath();
    brush.globalAlpha = 0.5;
    brush.fill();
    brush.globalAlpha = 1;
  }
  brush.lineWidth = 1.1 * u;
  brush.beginPath();
  brush.arc(0, 0, r * 0.84, 0, 2 * Math.PI);
  brush.stroke();
  brush.scale(r / 300, r / 300);
  brush.translate(-262, -96);
  brush.fill(new Path2D('M70 150Q60 60 170 46q110-16 190 20 60 30 52 88-6 46-90 50H150q-74 0-80-54Z'));
  brush.fill(new Path2D('M96 176q-50-6-52-52 2-36 46-38 44-2 62 32 10 24-6 44-20 20-50 14Z'));
  brush.fill(new Path2D('M150 178H64q-22 0-22 15t22 15h104ZM330 178h64q22 2 20 16-4 14-22 14h-92Z'));
  brush.lineWidth = 26;
  brush.lineCap = 'round';
  brush.stroke(new Path2D('M398 134q56 4 48 56-6 20-44 16'));
  if (layer === 'relief') {
    brush.globalCompositeOperation = 'destination-out';
    brush.lineWidth = 7;
    brush.stroke(new Path2D('M70 124q12 9 24 0M118 92q34-22 46 12 8 40-16 58-26-12-30-70M160 184q30 8 60 2'));
    brush.globalCompositeOperation = 'source-over';
  }
  brush.restore();
  if (layer === 'foil') return;
  brush.lineWidth = 0.7 * u;
  brush.globalAlpha = 0.7;
  brush.beginPath();
  for (let i = 0; i < 9; i++) {
    const y = (80 + i * 0.01) * u;
    brush.moveTo(cx - (16 - i * 1.5) * u, y + i * 1.25 * u);
    brush.lineTo(cx + (16 - i * 1.5) * u, y + i * 1.25 * u);
  }
  brush.stroke();
  brush.globalAlpha = 1;
}

const css = `
.prize { width: 100%; height: 100vh; }
.prize .lit-words { padding: 9%; color: #ecc98a; font-size: clamp(18px, 3vw, 30px); line-height: 1.2; }
.prize .lit-words strong { display: block; font-size: 2.6em; line-height: 0.95; }
`;

export const Demo = (props: object) => (
  <div className="prize">
    <style>{css}</style>
    <CardWithRealLight label="Lamp. Arrow keys move it" {...props} draw={award}>
      <strong>Second prize</strong>
      for lying down. Harlow Point, 2026
    </CardWithRealLight>
  </div>
);
