import type { Reading } from './read.ts';

const safe = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

type Lit = { name: string; lines: string[] };

export function litLines(source: string, parts: readonly Lit[]) {
  const lines = source.split('\n');
  const lit = new Map<number, string>();
  for (const part of parts) {
    for (const wanted of part.lines) {
      lines.forEach((line, index) => {
        if (!line.includes(wanted)) return;
        lit.set(index, part.name);
        if (!/^\.[\w-]+.*\{$/.test(line)) return;
        for (let next = index + 1; next < lines.length; next++) {
          lit.set(next, part.name);
          if (lines[next] === '}') break;
        }
      });
    }
  }
  return lit;
}

export function briefOf(source: string) {
  const lines = source.split('\n');
  const start = lines.findIndex((line) => line.startsWith('export function'));
  const end = start < 0 ? lines.findIndex((line) => line.startsWith('<script')) : lines.indexOf('}', start) + 1;
  return end > 0 ? end : lines.length;
}

export function renderCode(reading: Reading, lit: ReadonlyMap<number, string> = new Map(), from = 0, to = reading.lines.length) {
  return reading.lines
    .slice(from, to)
    .map((line, offset) => {
      const index = from + offset;
      const part = lit.get(index);
      const inner = line
        .map((token) => {
          const value = token.value === undefined ? undefined : reading.values[token.value]!;
          const attributes = [
            token.tone === 'plain' ? '' : ` data-tone="${token.tone}"`,
            token.curve ? ` data-curve="${safe(token.curve)}"` : '',
            value?.kind === 'number' ? ` data-value="${value.index}" role="spinbutton" tabindex="-1" aria-label="Value ${safe(value.text)}" aria-valuenow="${safe(value.text)}"` : '',
            value?.kind === 'colour' ? ` data-colour="${value.text.startsWith('#') ? '' : '#'}${safe(value.text)}"` : '',
          ].join('');
          return attributes ? `<span${attributes}>${safe(token.text)}</span>` : safe(token.text);
        })
        .join('');
      return `<span data-line="${index}"${part ? ` data-part="${safe(part)}"` : ''}>${inner || ' '}\n</span>`;
    })
    .join('');
}
