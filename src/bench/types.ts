import type { Meta, Option } from '../../components/meta.ts';
import type { Value } from '@/code/values.ts';

export type Form = 'react' | 'html';
export type Listing = { source: string; values: Value[]; code: string; rest: string; lines: number; brief: number };
export type Dial = Option & { standard: string; index: Record<Form, number> };
export type Piece = {
  meta: Meta;
  listing: Record<Form, Listing>;
  dials: Dial[];
  size: Record<Form, number>;
  install: string;
  namespace: string;
  server: string;
};
export type Changed = Record<Form, Record<number, string>>;
