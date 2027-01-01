import { createHighlighter, type HighlighterGeneric, type ThemeRegistration } from 'shiki';

export type Tone = 'plain' | 'keyword' | 'string' | 'number' | 'colour' | 'name' | 'type' | 'tag' | 'property' | 'quiet';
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
export type Token = { text: string; tone: Tone; value?: number; curve?: string };
export type Reading = { lines: Token[][]; values: Value[] };

const scopes: [Tone, string[]][] = [
  ['keyword', ['keyword', 'storage', 'keyword.operator.new', 'keyword.operator.expression', 'keyword.control.at-rule']],
  ['quiet', ['punctuation', 'keyword.operator', 'meta.brace', 'comment', 'storage.type.function.arrow', 'entity.name.tag.reference']],
  ['string', ['string', 'punctuation.definition.string', 'support.constant.property-value', 'support.constant.font-name']],
  ['number', ['constant.numeric', 'keyword.other.unit']],
  ['colour', ['constant.other.color']],
  ['name', ['entity.name.function', 'support.function', 'variable.function']],
  ['type', ['entity.name.type', 'support.type.primitive', 'support.class', 'entity.other.inherited-class']],
  ['tag', ['entity.name.tag', 'support.class.component', 'entity.other.attribute-name.class.css', 'entity.other.attribute-name.pseudo-element.css', 'entity.other.attribute-name.pseudo-class.css']],
  ['property', ['entity.other.attribute-name', 'support.type.property-name', 'variable.css', 'variable.argument.css']],
];

const toneColour = (index: number) => `#0000${(index + 16).toString(16).toUpperCase()}`;
const tones = new Map<string, Tone>(scopes.map(([tone], index) => [toneColour(index), tone]));

const theme: ThemeRegistration = {
  name: 'steel',
  type: 'light',
  colors: { 'editor.foreground': '#000001', 'editor.background': '#FFFFFF' },
  tokenColors: scopes.map(([, scope], index) => ({ scope, settings: { foreground: toneColour(index) } })),
};

let highlighter: Promise<HighlighterGeneric<string, string>> | null = null;

const ready = () => {
  highlighter ??= createHighlighter({
    themes: [theme],
    langs: ['tsx', 'html', 'css', 'bash', 'json', 'markdown'],
  }) as Promise<HighlighterGeneric<string, string>>;
  return highlighter;
};

type Piece = { start: number; text: string; tone: Tone };

async function pieces(source: string, lang: string): Promise<Piece[]> {
  const made = await ready();
  const { tokens } = made.codeToTokens(source, { lang, theme: 'steel' });
  return tokens.flat().map((token) => ({
    start: token.offset,
    text: token.content,
    tone: tones.get(token.color?.toUpperCase() ?? '') ?? 'plain',
  }));
}

export function styleRange(source: string, language: Language): [number, number] | null {
  const [open, close] = language === 'html' ? ['<style>\n', '</style>'] : ['const css = `', '`;'];
  const start = source.indexOf(open);
  if (start < 0 || (language !== 'html' && language !== 'tsx')) return null;
  return [start + open.length, source.indexOf(close, start + open.length)];
}

const SCRIPT_CONSTANTS = new Set(['0', '1', '2']);

export async function readSource(source: string, language: Language): Promise<Reading> {
  let found = await pieces(source, language);
  const style = styleRange(source, language);
  if (style && language === 'tsx') {
    const inner = await pieces(source.slice(...style), 'css');
    found = [
      ...found.filter((piece) => piece.start + piece.text.length <= style[0]),
      ...inner.map((piece) => ({ ...piece, start: piece.start + style[0] })),
      ...found.filter((piece) => piece.start >= style[1]),
    ];
  }

  const curves = [...source.matchAll(/cubic-bezier\(([^)]+)\)/g)].map((match) => ({
    start: match.index,
    end: match.index + match[0].length,
    text: match[1]!,
  }));
  const values: Value[] = [];
  const lines: Token[][] = source.split('\n').map(() => []);
  const starts = [0];
  for (let i = 0; i < source.length; i++) if (source[i] === '\n') starts.push(i + 1);

  const put = (at: number, token: Token) => {
    let line = 0;
    let high = starts.length - 1;
    while (line < high) {
      const middle = Math.ceil((line + high) / 2);
      if (starts[middle]! <= at) line = middle;
      else high = middle - 1;
    }
    lines[line]!.push(token);
  };

  let cursor = 0;
  const gap = (until: number) => {
    let at = cursor;
    for (const text of source.slice(cursor, until).split(/(\n)/)) {
      if (text && text !== '\n') put(at, { text, tone: 'plain' });
      at += text.length;
    }
  };

  for (const piece of found) {
    if (piece.start > cursor) gap(piece.start);
    cursor = piece.start + piece.text.length;
    const inStyle = style !== null && piece.start >= style[0] && piece.start < style[1];
    const curve = curves.find((each) => piece.start >= each.start && piece.start < each.end)?.text;
    for (const part of split(piece, inStyle)) {
      const token: Token = { text: part.text, tone: part.tone };
      if (curve) token.curve = curve;
      if (part.kind) {
        token.value = values.length;
        values.push({
          index: values.length,
          start: part.start,
          end: part.start + part.text.length,
          text: part.text,
          kind: part.kind,
          place: inStyle ? 'style' : 'script',
        });
      }
      put(part.start, token);
    }
  }
  gap(source.length);
  nameConstants(source, values);
  return { lines: lines.map(join), values };
}

type Part = Piece & { kind?: Value['kind'] };

function split(piece: Piece, inStyle: boolean): Part[] {
  if (piece.tone === 'number') return splitNumbers(piece, inStyle);
  if (inStyle && piece.tone === 'plain' && /\d/.test(piece.text)) return splitNumbers(piece, inStyle);
  if (piece.tone !== 'string' && piece.tone !== 'colour') return [piece];
  const colour = (piece.tone === 'colour' ? /#?[0-9a-f]{6}\b|#?[0-9a-f]{3}\b/i : /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/i).exec(piece.text);
  if (!colour) return [piece];
  const end = colour.index + colour[0].length;
  return [
    { start: piece.start, text: piece.text.slice(0, colour.index), tone: piece.tone },
    { start: piece.start + colour.index, text: colour[0], tone: 'colour' as const, kind: 'colour' as const },
    { start: piece.start + end, text: piece.text.slice(end), tone: piece.tone },
  ].filter((part) => part.text);
}

function splitNumbers(piece: Piece, inStyle: boolean): Part[] {
  const parts: Part[] = [];
  let start = piece.start;
  for (const text of piece.text.split(/((?<![\w#.])\d*\.?\d+)/)) {
    const number = /^\d*\.?\d+$/.test(text);
    const fixed = inStyle ? Number(text) === 0 : SCRIPT_CONSTANTS.has(text);
    const part: Part = { start, text, tone: number ? 'number' : piece.tone };
    if (number && !fixed) part.kind = 'number';
    if (text) parts.push(part);
    start += text.length;
  }
  return parts;
}

function join(line: Token[]) {
  const joined: Token[] = [];
  for (const token of line) {
    const last = joined.at(-1);
    const plain = token.value === undefined && !token.curve && last?.value === undefined && !last?.curve;
    if (last && plain && (last.tone === token.tone || !token.text.trim())) last.text += token.text;
    else joined.push({ ...token });
  }
  return joined;
}

function nameConstants(source: string, values: Value[]) {
  for (const match of source.matchAll(/^const (\w+) = ([\d.]+);$/gm)) {
    const at = match.index + match[0].indexOf(match[2]!, 6 + match[1]!.length);
    const value = values.find((each) => each.start === at);
    if (value) value.name = match[1]!;
  }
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
