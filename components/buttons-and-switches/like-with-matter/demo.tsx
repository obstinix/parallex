import { LikeWithMatter } from './react.tsx';

const specks = Array.from({ length: 46 }, (_, i) => {
  const [turn, far] = [i * 2.39996, Math.sqrt((i + 0.5) / 46)];
  return `<circle cx="${(196 + Math.cos(turn) * far * 150).toFixed(0)}" cy="${(126 + Math.sin(turn) * far * 78).toFixed(0)}" r="${(1.6 + ((i * 7) % 5) * 0.55).toFixed(1)}"/>`;
}).join('');
const stone = `<path d="M30 142Q24 84 90 50q84-40 176-16 92 26 98 92 2 62-78 84-96 26-178 6-70-18-78-74Z" fill="var(--slate, #4c545e)"/><g fill="var(--foreground, #14171c)" opacity=".38">${specks}</g><path d="M62 74q92 74 240 128M108 42q82 76 220 142" fill="none" stroke="var(--card, #eef0f2)" stroke-width="9"/><path d="M84 56q88 76 232 138" fill="none" stroke="var(--card, #eef0f2)" stroke-width="3"/>`;

const css = `
.pebble { display: grid; justify-items: center; width: min(440px, 90vw); }
.pebble > svg { display: block; width: min(360px, 76vw); }
.pebble p { margin: 20px 0 14px; font-size: 19px; text-align: center; }
`;

export const Demo = (props: object) => (
  <div className="pebble">
    <style>{css}</style>
    <svg viewBox="20 16 354 222" role="img" aria-label="A speckled stone with three white lines" dangerouslySetInnerHTML={{ __html: stone }} />
    <p>A stone. Found on Tuesday.</p>
    <LikeWithMatter label="Like the stone" count={41} {...props} />
  </div>
);
