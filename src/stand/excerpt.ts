import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readSource } from '@/code/read.ts';
import { litLines, renderCode } from '@/code/render.ts';
import { valueAfter } from '@/code/values.ts';
import { library } from '../../.generated/library.ts';
import type { Excerpt } from './listing.ts';
import { standing } from './standing.ts';

const GAP = '<span data-line data-gap>⋯\n</span>';

export async function excerptOf(id: string): Promise<Excerpt> {
  const { meta, folder } = library.find((each) => each.meta.id === id)!;
  const source = (await readFile(join(process.cwd(), 'components', folder, 'react.tsx'), 'utf8')).replaceAll('\r\n', '\n');
  const reading = await readSource(source, 'tsx');
  const lines = source.split('\n');
  const lit = litLines(source, meta.parts.map((part) => ({ name: part.name, lines: part.react })));
  const start = lines.findIndex((line) => line.startsWith('export function'));
  const end = lines.findIndex((line, index) => index > start && line.startsWith('}: '));
  const ranges: [number, number][] = [[start, end + 1]];
  for (let at = lines.findIndex((line) => line.startsWith('const css')) + 1; at < lines.length; at++) {
    const line = lines[at]!;
    if (!lit.has(at) || !/^\.[\w-]+(::\w+)?( \{|,)$/.test(line)) continue;
    const close = lines.indexOf('}', at);
    ranges.push([lines[at - 1]!.endsWith(',') ? at - 1 : at, close + 1]);
    at = close;
  }

  const props: Record<number, string> = {};
  for (let at = start; at < end; at++) {
    const prop = /^ {2}(\w+) = [\d.]+,$/.exec(lines[at]!)?.[1];
    const value = prop && valueAfter(source, reading.values, `  ${prop} = `);
    if (value) props[value.index] = prop;
  }
  const shown = (at: number) => ranges.some(([from, to]) => at >= from && at < to);
  const inside = new Set(reading.lines.flatMap((line, at) => (shown(at) ? line.flatMap((token) => token.value ?? []) : [])));
  return {
    id,
    name: meta.name,
    lines: lines.length,
    code: ranges.map(([from, to]) => renderCode(reading, lit, from, to)).join(GAP),
    values: reading.values.filter((value) => value.kind === 'number' && inside.has(value.index)).map((value) => [value.index, value.text]),
    props,
    dials: meta.options.map((option) => {
      const { index, text } = valueAfter(source, reading.values, option.react)!;
      return { ...option, standard: text, index: { react: index, html: -1 } };
    }),
    parts: meta.parts.map(({ name, selector }) => ({ name, selector })),
    ...(meta.spring && { spring: meta.spring }),
  };
}

export const excerpts = () => Promise.all(standing.map(excerptOf));
