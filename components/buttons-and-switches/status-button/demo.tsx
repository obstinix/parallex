import { StatusButton } from './react.tsx';

const pauseFor = (time: number) => new Promise((resolve) => setTimeout(resolve, time));
let calls = 0;
async function callLift(say: (words: string) => void) {
  const stuck = calls++ % 2 === 1;
  for (const floor of stuck ? [6, 5, 4] : [4, 3, 2, 1]) {
    say(`Floor ${floor}`);
    await pauseFor(480);
  }
  if (stuck) throw new Error('Stuck. Take the stairs');
  return 'It is full';
}

const cabin = '<path d="M0 0h300v330H0Z" fill="var(--straw, #c9973a)"/><path d="M0 306h300v24H0Z" fill="var(--bronze, #9a4f2b)"/><path d="M36 92h228" stroke="var(--bronze, #9a4f2b)" stroke-width="5"/><g transform="translate(150 306)"><path d="M-62-8q-16 0-16-18v-222q0-26 26-26h58q12 0 12 14v252Z" fill="var(--plum, #6a2c63)"/><path d="M18-262h22q26 0 26 24v204q0 26-26 26H18Z" fill="#8a3f81"/><path d="M-30-262v246M-30-140h48" stroke="#4d1f48" stroke-width="5"/><path d="M-78-236h-12v20h12ZM-78-60h-12v20h12Z" fill="var(--foreground, #14171c)"/></g><g transform="translate(252 306)"><path d="M-20 0l-5-44h46L16 0Z" fill="var(--foreground, #14171c)"/><path d="M-2-44q-26-30-20-74 20 22 20 74Zm2 0q-2-62 20-92 14 46-20 92Zm4 0q12-34 30-40 0 30-30 40Z" fill="var(--peacock, #1d4e9e)"/></g>';

const css = `
.lift { position: relative; display: grid; justify-items: center; align-content: end; gap: 26px; width: min(430px, 88vw); }
.lift-shaft { position: relative; box-sizing: border-box; width: min(300px, 74vw, 50vh); overflow: hidden; border: 14px solid var(--slate); border-bottom: 6px solid var(--foreground); }
.lift-shaft svg { display: block; width: 100%; }
.lift-shaft i { position: absolute; top: 0; left: 0; box-sizing: border-box; width: 50%; height: 100%; border-right: 2px solid var(--slate); background: var(--card); transition: transform 700ms cubic-bezier(0.6, 0, 0.2, 1); }
.lift-shaft i + i { left: 50%; border-right: 0; border-left: 2px solid var(--slate); }
.lift:has([data-state='done']) .lift-shaft i { transform: translateX(-94%); }
.lift:has([data-state='done']) .lift-shaft i + i { transform: translateX(94%); }
@media (prefers-reduced-motion: reduce) { .lift-shaft i { transition: none; } }
`;

export const Demo = (props: object) => (
  <div className="lift">
    <style>{css}</style>
    <div className="lift-shaft">
      <svg viewBox="0 0 300 330" role="img" aria-label="A lift. There is a sofa in it" dangerouslySetInnerHTML={{ __html: cabin }} />
      <i />
      <i />
    </div>
    <StatusButton {...props} run={callLift}>Call the lift</StatusButton>
  </div>
);
