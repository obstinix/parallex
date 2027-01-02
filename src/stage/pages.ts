import type { Meta } from '../../components/meta.ts';
import type { Value } from '../code/values.ts';
import { instrument, styleText } from './instrument.ts';
import type { Given } from './runtime.ts';

type Pair<T> = { react: T; html: T };

const RUNTIME = '<script src="/stage/runtime.js"></script>';
const LOOK = ['tokens', 'stage'].map((sheet) => `<link rel="stylesheet" href="/stage/${sheet}.css">`).join('\n');
const QUIET = '<meta name="robots" content="noindex">\n<link rel="icon" href="data:,">';

const inScript = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003c');

function given(meta: Meta, values: Value[], style: Given['style'], styleSelector: string) {
  const facts: Given = {
    values: values.map((value) => value.text),
    names: Object.fromEntries(values.filter((value) => value.name).map((value) => [value.name!, value.index])),
    style,
    styleSelector,
    parts: meta.parts.map(({ name, selector }) => ({ name, selector })),
    traced: meta.traced,
  };
  return `<script>stage.prepare(${inScript(facts)})</script>`;
}

const VANILLA_MOUNT = `<script>{
  const markup = document.querySelector('[data-markup]');
  const code = document.querySelector('script[data-code]').textContent;
  const body = markup.innerHTML;
  const start = () => new Promise((resolve) => {
    markup.innerHTML = body;
    window.__started = resolve;
    const script = document.createElement('script');
    script.type = 'module';
    script.textContent = code + '\\nwindow.__started();';
    markup.append(script);
    script.remove();
  });
  stage.run({ start, refresh() {}, stop() { markup.innerHTML = ''; } });
}</script>`;

export function stagePages(meta: Meta, sources: Pair<string>, values: Pair<Value[]>, hasDemo = false) {
  const react = `<!doctype html>
<html lang="en" data-ground="day">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${QUIET}
<title>${meta.name}, React</title>
${RUNTIME}
${LOOK}
${given(meta, values.react, styleText(sources.react, values.react, 'tsx'), `style[data-href~="${meta.id}"]`)}
</head>
<body>
<div id="piece"></div>
<script type="module" src="/stage/pieces/${meta.id}.js"></script>
</body>
</html>
`;

  const entry = `import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { ${hasDemo ? 'Demo' : meta.exported} as Piece } from './${meta.id}.${hasDemo ? 'demo' : 'piece'}.tsx';

const props = ${JSON.stringify(meta.demo)};
let root: Root | null = null;
const show = () => flushSync(() => root?.render(createElement(Piece as never, { ...props })));

void window.stage.run({
  start() {
    root = createRoot(document.getElementById('piece')!);
    show();
  },
  refresh: show,
  stop() {
    root?.unmount();
    root = null;
  },
});
`;

  const running = instrument(sources.html, values.html);
  const html = running
    .replace('<head>\n', `<head>\n${QUIET}\n${RUNTIME}\n${given(meta, values.html, styleText(sources.html, values.html, 'html'), 'style')}\n`)
    .replace('</head>', `${LOOK}\n</head>`)
    .replace('<body>\n', '<body>\n<div data-markup>')
    .replace('<script type="module">\n', '</div><script type="text/plain" data-code>\n')
    .replace('</body>', `${VANILLA_MOUNT}\n</body>`);

  return { react, html, entry, piece: instrument(sources.react, values.react) };
}
