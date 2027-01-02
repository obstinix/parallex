import type { Group, Input } from '../../components/meta.ts';

export type Entry = {
  id: string;
  name: string;
  group: Group;
  sentence: string;
  words: string[];
  inputs: Input[];
  dependencies: string[];
};
export type Found = Entry & { why: string };

const clean = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');

function score(query: string[], entry: Entry): [number, string] {
  let total = 0;
  let why = '';
  for (const word of query) {
    const name = clean(entry.name);
    const matched = entry.words.find((each) => clean(each).split(' ').some((part) => part.startsWith(word)));
    if (name.startsWith(word)) total += 12;
    else if (name.split(' ').some((part) => part.startsWith(word))) total += 9;
    else if (matched) {
      total += 6;
      why ||= matched;
    } else if (clean(entry.group).includes(word)) {
      total += 4;
      why ||= entry.group;
    } else if (clean(entry.sentence).split(' ').some((part) => part.startsWith(word))) total += 2;
    else return [0, ''];
  }
  return [total, why];
}

export function search(entries: readonly Entry[], query: string): Found[] {
  const words = clean(query).split(' ').filter((word) => word && !['the', 'a', 'an', 'on', 'to'].includes(word));
  if (!words.length) return entries.map((entry) => ({ ...entry, why: entry.group }));
  return entries
    .map((entry) => ({ entry, found: score(words, entry) }))
    .filter(({ found }) => found[0] > 0)
    .sort((a, b) => b.found[0] - a.found[0] || a.entry.name.localeCompare(b.entry.name))
    .map(({ entry, found }) => ({ ...entry, why: found[1] || entry.group }));
}

export function byGroup(entries: readonly Entry[]) {
  const groups = new Map<Group, Entry[]>();
  for (const entry of entries) groups.set(entry.group, [...(groups.get(entry.group) ?? []), entry]);
  return [...groups];
}
