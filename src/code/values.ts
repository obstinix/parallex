export type Language = 'tsx' | 'html' | 'bash' | 'json' | 'markdown';
export type Value = {
  index: number;
  start: number;
  end: number;
  text: string;
  kind: 'number' | 'colour';
  place: 'script' | 'style';
  name?: string;
};

export function styleRange(source: string, language: Language): [number, number] | null {
  const [open, close] = language === 'html' ? ['<style>\n', '</style>'] : ['const css = `', '`;'];
  const start = source.indexOf(open);
  if (start < 0 || (language !== 'html' && language !== 'tsx')) return null;
  return [start + open.length, source.indexOf(close, start + open.length)];
}

export function valueAfter(source: string, values: readonly Value[], text: string) {
  const at = source.indexOf(text);
  return at < 0 ? undefined : values.find((value) => value.start >= at && value.start <= at + text.length + 1);
}

export function writeValues(source: string, values: readonly Value[], changed: Readonly<Record<number, string>>) {
  let result = '';
  let cursor = 0;
  for (const value of values) {
    result += source.slice(cursor, value.start) + (changed[value.index] ?? value.text);
    cursor = value.end;
  }
  return result + source.slice(cursor);
}
