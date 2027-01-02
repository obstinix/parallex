import type { Dial, Listing } from '@/bench/types.ts';

export type Excerpt = {
  id: string;
  name: string;
  lines: number;
  code: string;
  values: [index: number, text: string][];
  props: Record<number, string>;
  dials: Dial[];
  parts: { name: string; selector: string }[];
  spring?: { stiffness: string; damping: string };
};

export const listingOf = ({ code, values, lines }: Excerpt): Listing => {
  const found: Listing['values'] = [];
  for (const [index, text] of values) found[index] = { index, text, start: 0, end: 0, kind: 'number', place: 'style' };
  return { source: '', values: found, code, rest: '', lines, brief: lines };
};
