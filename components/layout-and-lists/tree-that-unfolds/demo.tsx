import { TreeThatUnfolds } from './react.tsx';

type Excuse = { name: string; children?: Excuse[] };
const excuses: Excuse[] = [
  {
    name: 'We are late',
    children: [
      {
        name: 'The car did not start',
        children: [{ name: 'It was locked', children: [{ name: 'Milo had the key', children: [{ name: 'Milo was up the tree' }, { name: 'So was the key' }] }] }, { name: 'It is not our car' }],
      },
      { name: 'The bus did start', children: [{ name: 'Early, for once' }, { name: 'Without us' }] },
      { name: 'We were hoping it would be over' },
    ],
  },
];

const css = `
.excuses { box-sizing: border-box; width: min(560px, 100vw); min-height: min(560px, 100vh); padding: 20px 12px; }
.excuses .tree { font-size: clamp(16px, 4.4vw, 21px); }
.excuses .tree-label { padding: 0 clamp(13px, 3vw, 18px); }
.excuses .tree-label::after { width: 9px; height: 9px; margin-left: 12px; border-radius: 50%; background: var(--bronze); content: ''; }
.excuses .tree-label[aria-expanded='true']::after { background: none; box-shadow: inset 0 0 0 2.5px var(--bronze); }
.excuses .tree-label:not([aria-expanded])::after { display: none; }
.excuses [aria-level='1'] { border-radius: 99px; background: var(--foreground); color: var(--card); font-weight: 640; }
.excuses [aria-level='1']::after { background: var(--straw); }
.excuses [aria-level='1'][aria-expanded='true']::after { background: none; box-shadow: inset 0 0 0 2.5px var(--straw); }
`;

export const Demo = (props: object) => (
  <div className="excuses">
    <style>{css}</style>
    <TreeThatUnfolds label="Why we are late" {...props} roots={excuses} open={['We are late']} />
  </div>
);
