import { readdirSync, readFileSync } from 'node:fs';
import { parse } from '../src/core.ts';

export const library = readdirSync('library', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html')).sort().map((f) => parse(f, readFileSync(`library/${f}`, 'utf8').replaceAll('\r\n', '\n')));
