import { build, transform } from 'esbuild';
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import type { Meta } from '../components/meta.ts';
import { arrangement, groupOrder } from '../src/catalogue/arrange.ts';
import { readSource } from '../src/code/read.ts';
import { site } from '../src/site.ts';
import { registry, registryItem } from '../src/publish/registry.ts';
import { componentPage, directory } from '../src/publish/plain.ts';
import { standingModule } from '../src/stage/instrument.ts';
import { stagePages } from '../src/stage/pages.ts';
import { standing } from '../src/opening/standing.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const inRoot = (...path: string[]) => join(root, ...path);
const readText = async (...path: string[]) => (await readFile(inRoot(...path), 'utf8')).replaceAll('\r\n', '\n');

async function write(path: string, text: string) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text);
}

async function find() {
  const groups = (await readdir(inRoot('components'), { withFileTypes: true })).filter((entry) => entry.isDirectory());
  const found: { folder: string; meta: Meta; react: string; html: string; demo?: string }[] = [];
  for (const group of groups) {
    for (const id of await readdir(inRoot('components', group.name))) {
      const folder = `components/${group.name}/${id}`;
      const files = await readdir(inRoot(folder));
      if (!['meta.ts', 'react.tsx', 'vanilla.html'].every((file) => files.includes(file))) continue;
      const { meta } = (await import(pathToFileURL(inRoot(folder, 'meta.ts')).href)) as { meta: Meta };
      found.push({
        folder,
        meta,
        react: await readText(folder, 'react.tsx'),
        html: await readText(folder, 'vanilla.html'),
        ...(files.includes('demo.tsx') && { demo: await readText(folder, 'demo.tsx') }),
      });
    }
  }
  const placeOf = ({ group, id }: Meta) => groupOrder.indexOf(group) * 1000 + (Object.keys(arrangement).indexOf(id) + 1000) % 1000;
  return found.sort((a, b) => placeOf(a.meta) - placeOf(b.meta));
}

const zipped = (text: string) => gzipSync(text, { level: 9 }).length;

async function sizes(react: string, html: string) {
  const { code } = await transform(react, { loader: 'tsx', minify: true, jsx: 'automatic', target: 'es2022' });
  return { react: zipped(code), html: zipped(html) };
}

const started = performance.now();
const pieces = await find();
for (const folder of ['.generated', 'public/stage', 'public/r', 'public/components', 'public/tray']) {
  await rm(inRoot(folder), { recursive: true, force: true });
}

const engine = await readText('src/forge/needles.ts');
const engineInHtml = (await transform(engine, { loader: 'ts', target: 'es2022' })).code.replaceAll(/^export \{[\s\S]*?\};\n/gm, '');
await write(
  inRoot('.generated/needles.ts'),
  `export const inReact = ${JSON.stringify(engine)};\nexport const inHtml = ${JSON.stringify(engineInHtml)};\n`,
);

const entries: string[] = [];
const library: string[] = [];
for (const { folder, meta, react, html, demo } of pieces) {
  const reading = { react: await readSource(react, 'tsx'), html: await readSource(html, 'html') };
  const pages = stagePages(meta, { react, html }, { react: reading.react.values, html: reading.html.values }, demo !== undefined);
  await write(inRoot('.generated/stage', `${meta.id}.piece.tsx`), pages.piece);
  if (standing.includes(meta.id)) {
    await write(inRoot('.generated/standing', `${meta.id}.tsx`), standingModule(react, reading.react.values, meta.id));
  }
  if (demo) await write(inRoot('.generated/stage', `${meta.id}.demo.tsx`), demo.replace("'./react.tsx'", `'./${meta.id}.piece.tsx'`));
  await write(inRoot('.generated/stage', `${meta.id}.tsx`), pages.entry);
  await write(inRoot('public/stage', meta.id, 'react.html'), pages.react);
  await write(inRoot('public/stage', meta.id, 'html.html'), pages.html);
  entries.push(inRoot('.generated/stage', `${meta.id}.tsx`));
  await write(inRoot('public/r', `${meta.id}.json`), `${JSON.stringify(registryItem(meta, react), null, 2)}\n`);
  await write(inRoot('public/components', `${meta.id}.md`), componentPage(meta, react, html));
  await write(inRoot('public/components', `${meta.id}.html`), html);
  library.push(
    `  { meta: ${meta.id.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())}, folder: '${folder.replace('components/', '')}', size: ${JSON.stringify(await sizes(react, html))} },`,
  );
}

for (const { meta, react } of pieces) {
  const { id, name, exported, sentence, how, keys, calm, cleanUp, mustNotBreak, dependencies } = meta;
  const webgl = react.includes("getContext('webgl2'");
  await write(inRoot('public/tray', `${id}.json`), JSON.stringify({ id, name, exported, sentence, how, keys, calm, cleanUp, mustNotBreak, dependencies, webgl }));
}

const metas = pieces.map((piece) => piece.meta);
await write(inRoot('public/r/registry.json'), `${JSON.stringify(registry(metas), null, 2)}\n`);
await write(inRoot('public/llms.txt'), directory(metas));
await write(
  inRoot('.generated/library.ts'),
  `${pieces
    .map(({ folder, meta }) => `import { meta as ${meta.id.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())} } from '../${folder}/meta.ts';`)
    .join('\n')}\n\nexport const library = [\n${library.join('\n')}\n];\n`,
);

const entriesInIndex = pieces.map(({ meta }) => ({
  id: meta.id,
  name: meta.name,
  group: meta.group,
  sentence: meta.sentence,
  words: [...meta.behaviours, ...meta.inputs, ...meta.parts.map((part) => part.name)],
  inputs: meta.inputs,
  dependencies: meta.dependencies,
}));
await write(
  inRoot('.generated/index.ts'),
  `import type { Entry } from '../src/library/search.ts';\n\nexport const index: Entry[] = ${JSON.stringify(entriesInIndex, null, 2)};\n`,
);

const stood = standing.map((id) => pieces.find(({ meta }) => meta.id === id)!);
await write(
  inRoot('.generated/standing/sources.ts'),
  `${stood.map(({ folder }, index) => `import { meta as meta${index} } from '../../${folder}/meta.ts';`).join('\n')}\n\nexport const sources = {\n${stood
    .map(({ meta, react, html }, index) => `  '${meta.id}': { meta: meta${index}, react: ${JSON.stringify(react)}, html: ${JSON.stringify(html)} },`)
    .join('\n')}\n};\n`,
);

await copyFile(inRoot('src/stage/stage.css'), inRoot('public/stage/stage.css'));
await copyFile(inRoot('src/styles/tokens.css'), inRoot('public/stage/tokens.css'));
await copyFile(
  inRoot('node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-standard-normal.woff2'),
  inRoot('public/stage/sans.woff2'),
);
const shared = { bundle: true, minify: true, target: 'es2022', legalComments: 'none', logLevel: 'error' } as const;
await Promise.all([
  build({ ...shared, entryPoints: [inRoot('src/stage/runtime.ts')], outfile: inRoot('public/stage/runtime.js'), format: 'iife' }),
  build({
    ...shared,
    entryPoints: entries,
    outdir: inRoot('public/stage/pieces'),
    format: 'esm',
    splitting: true,
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
  }),
]);
process.stdout.write(`${pieces.length} composed for ${site.url} in ${Math.round(performance.now() - started)} ms\n`);
