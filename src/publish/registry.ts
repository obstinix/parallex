import type { Meta } from '../../components/meta.ts';
import { site } from '../site.ts';

const ITEM = 'https://ui.shadcn.com/schema/registry-item.json';
const LIST = 'https://ui.shadcn.com/schema/registry.json';

const summary = (meta: Meta) => ({
  name: meta.id,
  type: 'registry:component' as const,
  title: meta.name,
  description: meta.sentence,
  author: `${site.author} <${site.authorUrl}>`,
  dependencies: meta.dependencies,
  categories: [meta.group],
  docs: `${meta.name}: ${site.url}/components/${meta.id}/ This component is under the MIT License: ${site.url}/license/`,
});

const file = (meta: Meta) => ({ path: `registry/tuggernaut/${meta.id}.tsx`, type: 'registry:component' as const });

export const registryItem = (meta: Meta, source: string) => ({
  $schema: ITEM,
  ...summary(meta),
  files: [{ ...file(meta), content: source }],
});

export const registry = (metas: readonly Meta[]) => ({
  $schema: LIST,
  name: 'tuggernaut',
  homepage: site.url,
  items: metas.map((meta) => ({ ...summary(meta), files: [file(meta)] })),
});
