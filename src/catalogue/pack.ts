export type Place = { column: number; span: number; row: number; rows: number };

export const ROW = 10;
const FIRST = 78;
const PAIR = 62;
const TALL = 55;
const MID = 45;
const SIX = 6;

export function packWide(ids: readonly string[], mixed = true) {
  const places = new Map<string, Place>();
  let row = 1;
  let at = 0;
  let turned = false;
  const put = (column: number, span: number, down: number, rows: number) => places.set(ids[at++]!, { column, span, row: row + down, rows });
  const alone = (rows: number) => {
    put(1, 12, 0, rows);
    row += rows;
  };
  const pair = () => {
    const first = turned ? 5 : 7;
    put(1, first, 0, PAIR);
    put(first + 1, 12 - first, 0, PAIR);
    row += PAIR;
    turned = !turned;
  };
  const six = () => {
    for (const [index, rows] of [TALL, MID, TALL].entries()) put(1 + index * 4, 4, 0, rows);
    for (const [index, rows] of [MID, TALL, MID].entries()) put(1 + index * 4, 4, TALL + MID - rows, rows);
    row += TALL + MID;
  };
  if (ids.length % 2) alone(FIRST);
  while (at < ids.length) {
    pair();
    if (mixed && ids.length - at >= SIX) six();
  }
  return places;
}

export function packMedium(ids: readonly string[]) {
  const places = new Map<string, Place>();
  let row = 1;
  let turned = false;
  ids.forEach((id, at) => {
    const alone = ids.length % 2 === 1;
    if (alone && !at) {
      places.set(id, { column: 1, span: 12, row, rows: PAIR });
      row += PAIR;
      return;
    }
    const second = (at - Number(alone)) % 2 === 1;
    const first = turned ? 5 : 7;
    places.set(id, second ? { column: first + 1, span: 12 - first, row, rows: PAIR } : { column: 1, span: first, row, rows: PAIR });
    if (!second) return;
    row += PAIR;
    turned = !turned;
  });
  return places;
}
