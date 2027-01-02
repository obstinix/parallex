import type { Colours, Needles, Settings, Shape } from './needles.ts';

const TAU = 2 * Math.PI;
const LAP = 3200;

export function save(blob: Blob, name: string) {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}

export const pictureOf = (needles: Needles) =>
  new Promise<Blob>((resolve, reject) => needles.still(3, (canvas) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No picture'))), 'image/png')));

const kinds = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
export const canFilm = () => typeof MediaRecorder !== 'undefined' && kinds.some((kind) => MediaRecorder.isTypeSupported(kind));

export async function loopOf(needles: Needles, canvas: HTMLCanvasElement, told: (share: number) => void) {
  const began = performance.now();
  let request = 0;
  const circle = () => {
    const turn = (performance.now() - began) / LAP;
    needles.pass({ x: 0.5 + Math.cos(turn * TAU) * 0.44, y: 0.5 + Math.sin(turn * TAU) * 0.34, strength: 1.5 });
    told(Math.min(1, turn / 2));
    request = requestAnimationFrame(circle);
  };
  circle();
  const wait = (until: number) => new Promise((resolve) => setTimeout(resolve, began + until - performance.now()));
  await wait(LAP);
  const parts: Blob[] = [];
  const recorder = new MediaRecorder(canvas.captureStream(60), { mimeType: kinds.find((kind) => MediaRecorder.isTypeSupported(kind)), videoBitsPerSecond: 12_000_000 });
  recorder.ondataavailable = (event) => parts.push(event.data);
  const over = new Promise((resolve) => (recorder.onstop = resolve));
  recorder.start();
  await wait(LAP * 2);
  recorder.stop();
  await over;
  cancelAnimationFrame(request);
  needles.pass(null);
  return new Blob(parts, { type: 'video/webm' });
}

function pack(marks: ArrayLike<number>) {
  const numbers = new Int16Array(marks.length);
  for (let i = 0; i < marks.length; i++) numbers[i] = Math.round(marks[i]! * (i % 3 === 2 ? 8000 : 4000));
  const bytes = new Uint8Array(numbers.buffer);
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
}

const unpack = (typed: boolean) => `function unpack(text${typed ? ': string' : ''}) {
  const bytes = Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));
  return Float32Array.from(new Int16Array(bytes.buffer), (number, index) => number / (index % 3 === 2 ? 8000 : 4000));
}`;

const round = (settings: Settings) => JSON.stringify(settings, (_, value) => (typeof value === 'number' ? Number(value.toFixed(3)) : value), 2);
const escaped = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

type Taken = { shape: Shape; settings: Settings; colours: Record<'day' | 'night', Colours>; label: string };

export function asHtml(engine: string, { shape, settings, colours, label }: Taken) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escaped(label)}</title>
<style>
body {
  margin: 0;
  background: ${colours.day.ground};
}
canvas {
  display: block;
  width: 100%;
  height: 100vh;
  touch-action: pan-y;
}
@media (prefers-color-scheme: dark) {
  body {
    background: ${colours.night.ground};
  }
}
</style>
</head>
<body>
<canvas role="img" aria-label="${escaped(label)}"></canvas>
<script type="module">
const settings = ${round(settings)};

const colours = ${JSON.stringify({ day: { ...colours.day, ground: undefined }, night: { ...colours.night, ground: undefined } }, null, 2)};

const shape = { ratio: ${shape.ratio.toFixed(4)}, marks: unpack('${pack(shape.marks)}') };

${unpack(false)}

${engine.trim()}

const night = matchMedia('(prefers-color-scheme: dark)');
const needles = createNeedles(document.querySelector('canvas'), () => settings, () => (night.matches ? colours.night : colours.day));
needles.set(shape);
night.addEventListener('change', () => needles.repaint());
</script>
</body>
</html>
`;
}

export function asReact(engine: string, { shape, settings, colours, label }: Taken) {
  return `'use client';

import { useEffect, useRef } from 'react';

const settings: Settings = ${round(settings)};

const colours = ${JSON.stringify({ day: { ...colours.day, ground: undefined }, night: { ...colours.night, ground: undefined } }, null, 2)};

export function Filings({ label = ${JSON.stringify(label)}, night = false }: { label?: string; night?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const needles = useRef<Needles>(null);
  const dark = useRef(night);

  useEffect(() => {
    const made = createNeedles(canvas.current!, () => settings, () => (dark.current ? colours.night : colours.day));
    made.set({ ratio: ${shape.ratio.toFixed(4)}, marks: unpack(marks) });
    needles.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => {
    dark.current = night;
    needles.current?.repaint();
  }, [night]);

  return <canvas ref={canvas} role="img" aria-label={label} style={{ display: 'block', width: '100%', height: '100%', touchAction: 'pan-y' }} />;
}

${unpack(true)}

${engine.trim().replaceAll(/^export /gm, '')}

const marks = '${pack(shape.marks)}';
`;
}
