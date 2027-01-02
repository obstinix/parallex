import { Orbit } from './react.tsx';

const child = '<circle cx="90" cy="90" r="88" fill="var(--straw, #c9973a)"/><path d="M34 178q6-52 56-52t56 52a88 88 0 0 1-112 0Z" fill="#a32b25"/><path d="M76 112h28v22q-14 12-28 0Z" fill="#b9774a"/><path d="M48 74q0-44 42-44t42 44v14q0 38-42 40-42-2-42-40Z" fill="#b9774a"/><path d="M44 78q-10-62 46-62t46 62l-11-17-11 11-10-15-12 13-12-13-12 13Z" fill="#14171c"/><circle cx="74" cy="86" r="5" fill="#14171c"/><circle cx="106" cy="86" r="5" fill="#14171c"/><path d="M74 104q16 14 32 0" fill="none" stroke="#14171c" stroke-width="5" stroke-linecap="round"/>';
const household: { name: string; far: number; start: number; size: number; picture: string }[] = [
  { name: 'The dog', far: 0.46, start: 40, size: 66, picture: '<circle cx="50" cy="50" r="48" fill="#14171c"/><path d="M14 34q-14 14-8 38 14 4 20-10ZM86 34q14 14 8 38-14 4-20-10Z" fill="#2b3038"/><circle cx="36" cy="44" r="5" fill="#eef0f2"/><circle cx="64" cy="44" r="5" fill="#eef0f2"/><ellipse cx="50" cy="62" rx="10" ry="7" fill="#eef0f2"/><path d="M44 74q6 16 12 0Z" fill="#c23a31"/>' },
  { name: 'Ines', far: 0.68, start: 205, size: 74, picture: '<circle cx="50" cy="50" r="48" fill="var(--peacock, #1d4e9e)"/><circle cx="50" cy="18" r="13" fill="#14171c"/><path d="M26 48q0-26 24-26t24 26v10q0 22-24 24-24-2-24-24Z" fill="#8a5233"/><path d="M24 50q-4-32 26-32t26 32q-4-18-26-19-22 1-26 19Z" fill="#14171c"/><circle cx="41" cy="54" r="3.4" fill="#14171c"/><circle cx="59" cy="54" r="3.4" fill="#14171c"/><path d="M42 67q8 6 16 0" fill="none" stroke="#14171c" stroke-width="3.4" stroke-linecap="round"/>' },
  { name: 'Piet, explaining', far: 0.88, start: 320, size: 78, picture: '<circle cx="50" cy="50" r="48" fill="var(--plum, #6a2c63)"/><path d="M26 46q0-24 24-24t24 24v12q0 22-24 24-24-2-24-24Z" fill="#c98a5a"/><path d="M25 44q-5 10-1 18l4-2V42ZM75 44q5 10 1 18l-4-2V42Z" fill="#c3cad1"/><path d="M36 64q14-9 28 0-6 9-14 4-8 5-14-4Z" fill="#c3cad1"/><circle cx="41" cy="50" r="3.4" fill="#14171c"/><circle cx="59" cy="50" r="3.4" fill="#14171c"/><ellipse cx="50" cy="73" rx="6" ry="4" fill="#14171c"/>' },
  { name: 'School', far: 1.06, start: 110, size: 70, picture: '<circle cx="50" cy="50" r="48" fill="var(--bronze, #9a4f2b)"/><path d="M22 76V48l28-18 28 18v28Z" fill="#eef0f2"/><path d="M50 30V14l16 6-16 6" fill="#c23a31" stroke="#eef0f2" stroke-width="3"/><path d="M44 76V60h12v16ZM29 54h9v9h-9ZM62 54h9v9h-9Z" fill="#14171c"/>' },
];

const css = `
.centre-of-it { width: 100%; height: 100vh; }
.centre-of-it svg { display: block; }
.centre-of-it .orbit-centre { width: clamp(60px, 20vmin, 170px); }
.orbit-body { display: grid; justify-items: center; gap: 5px; font-size: clamp(14px, 2.4vmin, 17px); font-weight: 600; line-height: 1.1; text-align: center; white-space: nowrap; }
.orbit-body svg { width: calc(var(--size) * clamp(0.52px, 0.13vmin, 1.15px)); }
.orbit-body span { padding: 2px 8px 3px; border-radius: 8px; background: var(--background); }
`;

export const Demo = (props: object) => (
  <div className="centre-of-it">
    <style>{css}</style>
    <Orbit
      label="What turns around Milo, aged four"
      {...props}
      centre={<svg viewBox="0 0 180 180" aria-hidden="true" dangerouslySetInnerHTML={{ __html: child }} />}
      bodies={household.map(({ name, far, start, size, picture }) => ({
        far,
        start,
        body: (
          <>
            <svg viewBox="0 0 100 100" aria-hidden="true" style={{ '--size': size } as object} dangerouslySetInnerHTML={{ __html: picture }} />
            <span>{name}</span>
          </>
        ),
      }))}
    />
  </div>
);
