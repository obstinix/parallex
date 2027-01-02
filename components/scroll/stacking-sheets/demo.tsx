import { StackingSheets } from './react.tsx';

const weave: Record<string, string> = {
  cotton: 'linear-gradient(90deg, transparent 0 46%, color-mix(in srgb, var(--peacock, #1d4e9e) 22%, transparent) 0 54%, transparent 0) 0 0 / 34px 34px, var(--background, #dde1e5)',
  wool: 'linear-gradient(transparent 0 92px, var(--card, #eef0f2) 0 104px, transparent 0 118px, var(--card, #eef0f2) 0 124px, transparent 0) 0 20px / 100% 560px, var(--slate, #4c545e)',
  tartan: 'repeating-linear-gradient(90deg, rgb(0 0 0 / 0.3) 0 44px, transparent 0 88px, rgb(255 255 255 / 0.5) 0 91px, transparent 0 132px), repeating-linear-gradient(rgb(0 0 0 / 0.3) 0 44px, transparent 0 88px, rgb(255 255 255 / 0.5) 0 91px, transparent 0 132px), var(--bronze, #9a4f2b)',
  quilt: 'conic-gradient(from 45deg, var(--plum, #6a2c63) 0 25%, var(--straw, #c9973a) 0 50%, var(--plum, #6a2c63) 0 75%, var(--straw, #c9973a) 0) 50% 0 / 108px 108px',
};

const sleeper = '<path d="M150 70q250-44 500 0 30 130 0 250-250 36-500 0-30-120 0-250Z" fill="var(--card, #eef0f2)"/><path d="M196 96q204-30 408 0" fill="none" stroke="var(--background, #dde1e5)" stroke-width="5" stroke-linecap="round"/><path d="M288 560V420q0-58 60-66h104q60 8 60 66v140Z" fill="var(--peacock, #1d4e9e)"/><path d="M366 300h68v70q-34 26-68 0Z" fill="var(--straw, #c9973a)"/><path d="M322 216q0-84 78-84t78 84v40q0 78-78 78t-78-78Z" fill="var(--straw, #c9973a)"/><path d="M312 244q-16-132 88-134t92 134q-10-50-30-66-66 26-124-2-18 22-26 68Z" fill="var(--foreground, #14171c)"/><path d="M392 246q-6 20 8 22" fill="none" stroke="#14171c" stroke-width="4" stroke-linecap="round"/><g class="awake" fill="#14171c"><circle cx="368" cy="234" r="6"/><circle cx="432" cy="234" r="6"/><path d="M382 296q18-10 36 0" fill="none" stroke="#14171c" stroke-width="5" stroke-linecap="round"/></g><g class="asleep" fill="none" stroke="#14171c" stroke-width="5" stroke-linecap="round"><path d="M356 236q12 9 24 0M420 236q12 9 24 0M388 292q12 8 24 0"/></g>';

const dog = '<path d="M70 150Q60 60 170 46q110-16 190 20 60 30 52 88-6 46-90 50H150q-74 0-80-54Z" fill="#14171c"/><path d="M96 168q-34-4-38-44 2-34 40-36 42-2 60 30 10 24-6 42-20 18-56 8Z" fill="#14171c" stroke="#eef0f2" stroke-width="5"/><path d="M118 90q28-26 44 4 10 26-4 46-30-8-40-50Z" fill="#14171c" stroke="#eef0f2" stroke-width="5"/><ellipse cx="62" cy="128" rx="9" ry="7" fill="#eef0f2"/><path d="M88 122q9 7 18 0" fill="none" stroke="#eef0f2" stroke-width="4" stroke-linecap="round"/><path d="M402 130q52 6 44 54-4 24-44 20-90-4-150 2" fill="none" stroke="#14171c" stroke-width="24" stroke-linecap="round"/>';

const css = `
.bed { width: 100%; height: 100vh; overflow-y: auto; container-type: size; background: var(--card); color: var(--foreground); scrollbar-width: none; }
.bed:focus-visible { outline: 2px solid var(--ring); outline-offset: -4px; }
.bed .pile { --wide: min(760px, 92cqw); width: var(--wide); margin: 0 auto; }
.bed-base { height: 100%; background: linear-gradient(var(--foreground) 0 7cqh, transparent 0), var(--background); }
.bed-base svg { position: absolute; top: 2cqh; left: 50%; height: 62cqh; translate: -50% 0; }
.asleep { opacity: clamp(0, (var(--on, 0) - 3.2) * 4, 1); }
.awake { opacity: clamp(0, (3.4 - var(--on, 0)) * 4, 1); }
.cover { height: 100%; padding: 14px 24px 0; border-top: 20px solid var(--card); background: var(--weave); text-align: center; }
.cover h3 { display: inline-block; margin: 2.4cqh 0 0; padding: 0.16em 0.5em 0.24em; background: var(--card); font-size: clamp(30px, 8cqmin, 58px); font-weight: 640; font-stretch: 84%; letter-spacing: -0.04em; line-height: 1; }
.cover svg { display: block; height: 23cqh; max-width: 90%; margin: 2.4cqh auto 0; }
`;

const covers: [string, string][] = [
  ['cotton', 'One sheet'],
  ['wool', 'The scratchy blanket'],
  ['tartan', 'The good blanket'],
  ['quilt', 'Now you cannot turn over'],
];

export const Demo = (props: object) => (
  <div className="bed" tabIndex={0} role="region" aria-label="A bed that gets warmer">
    <style>{css}</style>
    <StackingSheets {...props} head={0.42}>
      <div className="bed-base">
        <svg viewBox="110 0 580 560" role="img" aria-label="Somebody in bed" dangerouslySetInnerHTML={{ __html: sleeper }} />
      </div>
      {covers.map(([cloth, title]) => (
        <div key={cloth} className="cover" style={{ background: weave[cloth] }}>
          <h3>{title}</h3>
          {cloth === 'quilt' && <svg viewBox="40 30 430 190" role="img" aria-label="A dog, asleep on top" dangerouslySetInnerHTML={{ __html: dog }} />}
        </div>
      ))}
    </StackingSheets>
  </div>
);
