import { Pocket } from './react.tsx';

const css = `
.coat { width: min(600px, 94vw); height: min(620px, 78vh); }
.coat .pocket-card svg { display: block; width: 100%; height: 100%; }
`;

const ticket = `<svg viewBox="0 0 132 206" aria-hidden="true"><path fill="#bfe0ea" d="M0 6q0-6 6-6h120q6 0 6 6v50a9 9 0 0 0 0 18v126q0 6-6 6H6q-6 0-6-6V74a9 9 0 0 0 0-18Z"/><path d="M14 65h104" stroke="#14171c" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/><g fill="#14171c" font-family="system-ui, sans-serif"><text x="14" y="28" font-size="13" font-weight="600">Night bus</text><text x="118" y="44" font-size="33" font-weight="800" text-anchor="end">14</text><text x="14" y="48" font-size="12">One way</text><text x="14" y="94" font-size="12">From</text><text x="14" y="114" font-size="20" font-weight="750">Here</text><text x="14" y="140" font-size="12">To</text><text x="14" y="160" font-size="20" font-weight="750">Not here</text><text x="14" y="190" font-size="11">Not valid on buses</text></g></svg>`;

const list = `<svg viewBox="0 0 136 214" aria-hidden="true"><path fill="#f6e48b" d="M0 4 4 0l8 5 9-5 8 5 9-5 9 5 8-5 9 5 9-5 8 5 9-5 9 5 8-5 9 5 9-5 11 4v206H0Z"/><path d="M10 52h116M10 78h116M10 104h116M10 130h116M10 156h116M10 182h116" stroke="#7aa0b8" stroke-width="1.2"/><g fill="#1d2b6b" font-family="'Segoe Print', 'Bradley Hand', 'Chalkboard SE', cursive" font-size="17"><text x="14" y="32" font-weight="700">To buy</text><text x="14" y="74">milk</text><text x="14" y="100">string</text><text x="14" y="126">more string</text><text x="14" y="152">less string</text><text x="14" y="178">cat food</text></g><path d="M12 69q20-6 42-1" fill="none" stroke="#b3262e" stroke-width="2.6" stroke-linecap="round"/></svg>`;

const photo = `<svg viewBox="0 0 150 172" aria-hidden="true"><path fill="#fbfaf6" d="M3 0h144q3 0 3 3v166q0 3-3 3H3q-3 0-3-3V3q0-3 3-3Z"/><path fill="#8fb8a6" d="M11 11h128v116H11Z"/><path fill="#d98e4a" d="M11 101h128v26H11Z"/><g fill="#14171c"><path d="M36 112c-4-30 10-46 38-46s44 16 42 46Z"/><path d="M50 74 46 42l17 13q11-4 22 0l17-13-4 32q0 18-24 18t-24-18Z"/><path d="M112 108q24 4 20-18-2-8-8-5 4 12-12 11Z"/></g><g fill="#e9c93a"><circle cx="64" cy="68" r="5.4"/><circle cx="84" cy="68" r="5.4"/></g><g fill="#14171c"><circle cx="64" cy="68" r="2"/><circle cx="84" cy="68" r="2"/></g><path fill="none" stroke="#cf2f5b" stroke-width="2.6" stroke-linecap="round" d="M58 104q-14-14 4-16 20 0 8 12-12 8 10 10 26-2 18-16-12-10-18 2 4 16 32 10"/><text x="75" y="154" font-family="'Segoe Print', 'Bradley Hand', 'Chalkboard SE', cursive" font-size="15" fill="#1d2b6b" text-anchor="middle">Not me. String.</text></svg>`;

const drawn = (html: string) => <span dangerouslySetInnerHTML={{ __html: html }} />;

const cards = [
  { id: 'ticket', name: 'Bus ticket', width: 132, height: 206, content: drawn(ticket) },
  { id: 'list', name: 'Shopping list', width: 136, height: 214, content: drawn(list) },
  { id: 'photo', name: 'Photo of the cat', width: 150, height: 172, content: drawn(photo) },
];

export function Demo(props: object) {
  return (
    <div className="coat">
      <style>{css}</style>
      <Pocket label="In the pocket" {...props} cards={cards} />
    </div>
  );
}
