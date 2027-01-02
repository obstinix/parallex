import { PeekingCarousel } from './react.tsx';

const posters = [
  {
    name: 'Harlow Point',
    words: 'Where the road ends',
    ground: '#c9973a',
    ink: '#14171c',
    art: '<path d="M0 300Q180 262 330 300T800 288V500H0Z" fill="#9a4f2b"/><path d="M360 500Q372 400 430 352T470 290" fill="none" stroke="#dde1e5" stroke-width="26"/><path d="M362 500Q374 402 431 354T470 292" fill="none" stroke="#14171c" stroke-width="3" stroke-dasharray="16 14"/><path d="M470 292v-58m-26-2h60l12 12-12 12h-60Z" fill="#14171c" stroke="#14171c" stroke-width="5"/>',
  },
  {
    name: 'Skerrow',
    words: 'The light is on',
    ground: '#14171c',
    ink: '#eef0f2',
    art: '<path d="M548 150L0 20v250Z" fill="#c9973a" opacity=".35"/><path d="M526 190h44l18 236H508ZM520 176h56v14h-56ZM532 138h32v38h-32ZM548 112l24 26h-48Z" fill="#eef0f2"/><path d="M518 268h60l5 52h-70ZM509 380h77l3 46h-83Z" fill="#9a4f2b"/><path d="M360 426Q480 384 640 408T800 440V500H320Z" fill="#4c545e"/>',
  },
  {
    name: 'Ormsay',
    words: 'Two pubs, one key',
    ground: '#1d4e9e',
    ink: '#eef0f2',
    art: '<path d="M90 420Q200 190 330 232 420 130 520 250 620 236 720 420Z" fill="#14171c"/><path d="M0 420h800v80H0Z" fill="#5c8cc7"/><path d="M390 400v-54l34-26 34 26v54ZM478 400v-40l26-20 26 20v40Z" fill="#eef0f2"/><path d="M414 362h20v38h-20ZM496 372h16v14h-16Z" fill="#c9973a"/>',
  },
  {
    name: 'Tern Rock',
    words: 'Bring your own chair',
    ground: '#dde1e5',
    ink: '#14171c',
    art: '<circle cx="600" cy="150" r="62" fill="#9a4f2b"/><path d="M300 430Q320 330 390 322q70-12 96 46 60 4 74 62Z" fill="#14171c"/><path d="M402 322v-34h44v34m-44-34l-8-46m52 46v34" fill="none" stroke="#14171c" stroke-width="8"/><path d="M0 428q50-16 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0V500H0Z" fill="#4c545e"/><path d="M180 140q18-20 34 0 16-20 34 0M250 196q12-14 24 0 12-14 24 0M120 220q10-12 20 0 10-12 20 0" fill="none" stroke="#14171c" stroke-width="6" stroke-linecap="round"/>',
  },
  {
    name: 'Corran',
    words: 'Ask for the other bay',
    ground: '#6a2c63',
    ink: '#eef0f2',
    art: '<path d="M0 260Q260 200 430 330T800 372V500H0Z" fill="#9a4f2b"/><path d="M0 372Q240 330 420 420T800 440V500H0Z" fill="#c9973a"/><path d="M560 300l70-86 70 86Z" fill="#14171c"/><path d="M630 300v44M606 344h50" stroke="#14171c" stroke-width="7"/><path d="M630 214l-16 86h32Z" fill="#eef0f2"/>',
  },
];

const css = `
.coast { width: 100%; height: 100vh; }
.poster { position: relative; }
.poster svg { display: block; width: 100%; height: 100%; }
.poster p { position: absolute; top: 7%; left: 6%; margin: 0; font-size: clamp(34px, 7vw, 84px); font-weight: 640; font-stretch: 80%; letter-spacing: -0.045em; line-height: 0.9; }
.poster span { display: block; margin-top: 0.5em; font-size: 0.32em; font-weight: 500; font-stretch: 92%; letter-spacing: -0.01em; }
`;

export const Demo = (props: object) => (
  <div className="coast">
    <style>{css}</style>
    <PeekingCarousel
      label="Posters of the coast"
      {...props}
      slides={posters.map(({ name, words, ground, ink, art }) => ({
        name,
        picture: (
          <div className="poster" style={{ background: ground, color: ink }}>
            <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />
            <p>
              {name}
              <span>{words}</span>
            </p>
          </div>
        ),
      }))}
    />
  </div>
);
