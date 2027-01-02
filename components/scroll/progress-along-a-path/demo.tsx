import { ProgressAlongAPath } from './react.tsx';

function fuse(width: number, height: number) {
  const narrow = width < 620;
  const side = narrow ? width * 0.12 : width * 0.1;
  const [left, right] = [side, width - side];
  const middle = width / 2;
  const end = height - Math.min(560, height * 0.14);
  const turns = [0.1, 0.235, 0.37, 0.505, 0.64, 0.775].map((share) => share * height);
  const bend = Math.min(90, width * 0.12);
  let line = `M${right} -20V${turns[0]! - bend}`;
  turns.forEach((y, index) => {
    const way = index % 2 ? 1 : -1;
    const [from, to] = index % 2 ? [left, right] : [right, left];
    const loop = narrow ? 24 : 44;
    line += `Q${from} ${y} ${from + way * bend} ${y}H${middle - way * loop}c${way * loop * 1.9} 0 ${way * loop * 1.9} ${-loop * 1.7} ${way * loop} ${-loop * 1.7}s${-way * loop * 0.9} ${loop * 1.7} ${way * loop} ${loop * 1.7}H${to - way * bend}Q${to} ${y} ${to} ${y + bend}`;
    line += `V${(turns[index + 1] ?? y + height * 0.08) - bend}`;
  });
  const last = turns.length % 2 ? left : right;
  const low = turns.at(-1)! + height * 0.08;
  return `${line}V${low - bend}Q${last} ${low} ${last + (last > middle ? -bend : bend)} ${low}H${middle + (last > middle ? 60 : -60)}Q${middle} ${low} ${middle} ${low + 60}V${end}`;
}

const spark = '<g class="spark"><path d="M0-30 5-9 21-21 9-5 30 0 9 5 21 21 5 9 0 30-5 9-21 21-9 5-30 0-9-5-21-21-5-9Z" fill="var(--straw, #c9973a)"/><circle r="8" fill="var(--card, #eef0f2)"/></g>';
const cake = '<path d="M192 40h16v92h-16Z" fill="var(--peacock, #1d4e9e)"/><path d="M192 62l16-12M192 86l16-12M192 110l16-12" stroke="var(--card, #eef0f2)" stroke-width="5"/><path d="M40 132h320q14 0 14 14v36q-20 26-40 0-20 26-40 0-20 26-40 0-20 26-40 0-20 26-40 0-20 26-40 0-20 26-40 0-20 26-40 0-20 26-40 0-14 18-28 6v-42q0-14 14-14Z" fill="var(--plum, #6a2c63)"/><path d="M26 190q14 12 28-8 20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0v98H26Z" fill="var(--straw, #c9973a)"/><path d="M0 280h400v14H0Z" fill="currentColor"/>';
const warnings = ['Do not light this.', 'You scrolled. It is lit.', 'It burns as fast as you scroll. Stop, and it waits.', 'You can also go back up. Real ones do not allow that.', 'It is a long fuse. You could be in the next village by now.', 'Cover your ears.', 'Look away.'];

const css = `
.fuse { width: 100%; height: 100vh; overflow-x: hidden; overflow-y: auto; container-type: size; color: var(--foreground); scrollbar-width: none; }
.fuse:focus-visible { outline: 2px solid var(--ring); outline-offset: -4px; }
.fuse .trail { height: max(560cqh, 3000px); }
.fuse p { position: absolute; right: 22cqw; left: 22cqw; max-width: 15ch; margin: 0; font-size: clamp(26px, 6.4cqmin, 54px); font-weight: 640; font-stretch: 84%; letter-spacing: -0.04em; line-height: 1; }
.fuse p:nth-of-type(even) { margin-left: auto; text-align: right; }
.fuse p[data-passed] { color: var(--slate); }
.fuse-end { position: absolute; bottom: 0; left: 50%; width: min(440px, 84cqw); translate: -50% 0; text-align: center; }
.fuse-end svg { display: block; width: 100%; overflow: visible; }
.fuse-end strong { display: block; padding: 26px 0 44px; font-size: clamp(28px, 7cqmin, 56px); font-weight: 640; font-stretch: 84%; letter-spacing: -0.04em; line-height: 1; opacity: clamp(0, (var(--along, 0) - 0.985) * 100, 1); }
.spark { rotate: calc(var(--along, 0) * 5400deg); scale: calc(1 - clamp(0, (var(--along, 0) - 0.99) * 60, 0.45)); }
`;

export const Demo = (props: object) => (
  <div className="fuse" tabIndex={0} role="region" aria-label="A long fuse">
    <style>{css}</style>
    <ProgressAlongAPath {...props} route={fuse} head={<g dangerouslySetInnerHTML={{ __html: spark }} />}>
      {warnings.map((text, index) => (
        <p key={text} data-stop="" style={{ top: `${3.4 + index * 13.5}%` }}>{text}</p>
      ))}
      <div className="fuse-end">
        <svg viewBox="0 0 400 294" role="img" aria-label="A cake with one candle" dangerouslySetInnerHTML={{ __html: cake }} />
        <strong>Many happy returns, Yuki.</strong>
      </div>
    </ProgressAlongAPath>
  </div>
);
