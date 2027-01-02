import { useState } from 'react';
import { IronOnPatch } from './react.tsx';

const css = `
.shirt { display: grid; gap: 6px; justify-items: center; width: min(600px, 94vw); }
.shirt-body { position: relative; width: 100%; height: min(600px, 74vh); filter: drop-shadow(0 8px 14px rgb(90 50 0 / .26)); }
.shirt-cloth { position: relative; height: 100%; margin: 0 14%; clip-path: url(#shirt); }
.shirt-body svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.shirt p { min-height: 1.4em; margin: 0; font-size: 20px; font-weight: 560; letter-spacing: -0.01em; text-align: center; }
`;

const sleeves = `<svg class="shirt-sleeves" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#dca02a" d="M15 5Q5 9 .6 35L12.6 39.5 15 33ZM85 5Q95 9 99.4 35L87.4 39.5 85 33Z"/><path fill="#b8811a" d="M15 12Q10 20 8.6 38L12.6 39.5 15 33ZM85 12Q90 20 91.4 38L87.4 39.5 85 33Z"/><path fill="none" stroke="#7a5204" stroke-opacity=".62" stroke-width=".34" stroke-dasharray="1.1 .8" d="M1.3 32.6 13.4 37.1M98.7 32.6 86.6 37.1"/></svg>`;

const seams = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="shirt" clipPathUnits="objectBoundingBox"><path d="M0 .05.27.01Q.5.11.73.01L1 .05V.975Q.5 1.01 0 .975Z"/></clipPath></defs><g fill="none" stroke="#7a5204" stroke-width=".34"><path fill="#e0a31f" stroke="none" d="M33.4 1Q50 11 66.6 1L70.5 1.8Q50 18 29.5 1.8Z"/><path stroke-opacity=".5" d="M29.5 1.8Q50 18 70.5 1.8"/><path stroke-opacity=".62" stroke-dasharray="1.1 .8" d="M28.4 2.1Q50 20 71.6 2.1M14 93.6Q50 97 86 93.6M14 95Q50 98.4 86 95"/></g></svg>`;

function label(brush: CanvasRenderingContext2D, width: number, height: number) {
  brush.fillStyle = '#17284a';
  brush.fillRect(0, 0, width, height);
  brush.fillStyle = '#f7ecd2';
  brush.textBaseline = 'middle';
  for (const [line, size, x, y] of [['DO NOT', 46, 92, 56], ['IRON', 62, 92, 103]] as const) {
    brush.font = `800 ${size}px 'Mona Sans', system-ui, sans-serif`;
    brush.fillText(line, x, y, width - x - 20);
  }
  brush.lineWidth = 6;
  brush.lineJoin = brush.lineCap = 'round';
  brush.strokeStyle = '#f7ecd2';
  brush.stroke(new Path2D('M24 98H80Q80 66 54 66H38M24 98Q24 80 42 80H76'));
  brush.strokeStyle = '#e8482f';
  brush.stroke(new Path2D('M24 52 80 108M80 52 24 108'));
}

const said = (stuck: boolean, tried: boolean) => (stuck ? 'You ironed it. It did say.' : tried ? 'Off again. Nobody saw.' : 'Hold it down to iron it on.');

export function Demo(props: object) {
  const [[stuck, tried], setState] = useState([false, false] as [boolean, boolean]);
  return (
    <div className="shirt">
      <style>{css}</style>
      <div className="shirt-body">
        <div dangerouslySetInnerHTML={{ __html: sleeves }} />
        <div className="shirt-cloth">
          <IronOnPatch label="Patch: do not iron" {...props} draw={label} onStick={(next) => setState([next, true])} />
        </div>
        <div dangerouslySetInnerHTML={{ __html: seams }} />
      </div>
      <p role="status">{said(stuck, tried)}</p>
    </div>
  );
}
