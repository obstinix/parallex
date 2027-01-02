import { EndlessGrid } from './react.tsx';

const sorts = 'RagQ&mK8tBe5GsW3kyA?fN2dJhZ%';
const weights = [860, 300, 620, 760, 440];
const widths = [78, 122, 96, 112, 84];
const at = (list: ArrayLike<string | number>, column: number, row: number, a: number, b: number) => {
  const index = (column * a + row * b) % list.length;
  return list[index < 0 ? index + list.length : index]!;
};

const css = `
.sort { display: grid; place-items: center; width: 100%; height: 100%; overflow: hidden; border-radius: 6px; background: var(--card); color: var(--foreground); font-size: 158px; line-height: 1; letter-spacing: 0; }
.sort[data-inked] { background: var(--foreground); color: var(--card); }
.sort span { translate: 0 -2%; }
`;

function Sort({ column, row }: { column: number; row: number }) {
  const inked = at([1, 0, 0, 1, 0, 0, 0], column, row, 3, 5) === 1;
  return (
    <div className="sort" data-inked={inked || undefined} style={{ fontWeight: at(weights, column, row, 2, 3), fontStretch: `${at(widths, column, row, 3, 1)}%` }}>
      <span>{at(sorts, column, row, 5, 11)}</span>
    </div>
  );
}

export const Demo = (props: object) => (
  <>
    <style>{css}</style>
    <EndlessGrid label="A tray of wooden type" height="100vh" {...props} cell={(column, row) => <Sort column={column} row={row} />} />
  </>
);
