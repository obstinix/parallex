import { type Language, styleRange, type Value } from '../code/values.ts';

export type StyleText = (string | number)[];

export function instrument(source: string, values: readonly Value[]) {
  let result = '';
  let cursor = 0;
  for (const value of values) {
    if (value.place === 'style') continue;
    if (value.name) {
      const declared = `const ${value.name} = `;
      result += `${source.slice(cursor, value.start - declared.length)}live(${value.index})`;
    } else {
      const read = value.kind === 'colour' ? `${value.text}` : `__v[${value.index}]`;
      result += source.slice(cursor, value.start) + read;
    }
    cursor = value.end;
  }
  return result + source.slice(cursor);
}

export function restore(instrumented: string, values: readonly Value[]) {
  return instrumented
    .replace(/live\((\d+)\)/g, (_, index) => {
      const value = values[Number(index)]!;
      return `const ${value.name} = ${value.text}`;
    })
    .replace(/__v\[(\d+)\]/g, (_, index) => values[Number(index)]!.text);
}

export function styleText(source: string, values: readonly Value[], language: Language): StyleText {
  const range = styleRange(source, language);
  if (!range) return [];
  const parts: StyleText = [];
  let cursor = range[0];
  for (const value of values) {
    if (value.place !== 'style') continue;
    parts.push(source.slice(cursor, value.start), value.index);
    cursor = value.end;
  }
  parts.push(source.slice(cursor, range[1]));
  return parts;
}

export function standingModule(source: string, values: readonly Value[], id: string) {
  const texts = values.map((value) => (value.kind === 'number' ? Number(value.text) : value.text));
  const facts = [id, texts, styleText(source, values, 'tsx')].map((fact) => JSON.stringify(fact)).join(', ');
  const body = instrument(source, values).replace(/^live\((\d+)\);$/gm, (_, index) => {
    const { name } = values[Number(index)]!;
    return `let ${name} = __v[${index}]!;\n__turns.push(() => {\n  ${name} = __v[${index}]!;\n});`;
  });
  return body.replace("'use client';\n", `'use client';\n\nimport { hold } from '../../src/opening/live.ts';\n\nconst { values: __v, turns: __turns } = hold(${facts});\n`);
}
