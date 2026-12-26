/** Everything that turns a library file into previews, copyable code and prompts. Used by the site and by the checks. */

export interface Option { key: string; label: string; min?: number; max?: number; step?: number; unit?: string; choices?: string[] }
export interface Component {
  id: string; category: string; name: string; purpose: string; how: string; tags: string[];
  layout: 'center' | 'fill' | 'scroll'; signature?: boolean; notes?: string; options: Option[]; css: string; html: string; js: string;
}
export interface Look { palette: string; dark: boolean; type: string; corners: string; motion: string }
export type Values = Record<string, string>;

type Tokens = [bg: string, surface: string, text: string, muted: string, line: string, accent: string, onAccent: string];
/** Each palette has a light and a dark set. scripts/core.test.ts checks their contrast. */
export const PALETTES: Record<string, { light: Tokens; dark: Tokens }> = {
  Key: { light: ['#00b140', '#ffffff', '#000000', '#062b14', '#0a7a35', '#000000', '#ffffff'], dark: ['#000000', '#101211', '#ffffff', '#aebbb3', '#38423c', '#00b140', '#000000'] },
  Paper: { light: ['#ffffff', '#ffffff', '#000000', '#4a524d', '#cdd5d0', '#000000', '#ffffff'], dark: ['#0a0c0b', '#161917', '#ffffff', '#aab4ae', '#3a433e', '#ffffff', '#000000'] },
  Cobalt: { light: ['#f3f4f7', '#ffffff', '#11133a', '#565975', '#c9ccd9', '#2340d9', '#ffffff'], dark: ['#0d0f26', '#171a38', '#eef0fb', '#a9adcc', '#34385f', '#8ea2ff', '#0d0f26'] },
  Marigold: { light: ['#f7f7f5', '#ffffff', '#22210f', '#605f4c', '#d3d2c5', '#ffc91f', '#22210f'], dark: ['#171710', '#22221a', '#f6f5ea', '#b5b3a0', '#45442f', '#ffd23f', '#171710'] },
  Fern: { light: ['#eff4f0', '#ffffff', '#10261c', '#4d6358', '#c4d2c9', '#0f7a4d', '#ffffff'], dark: ['#0c1a14', '#14271e', '#e9f5ee', '#9fbaac', '#2d4a3b', '#5fd39b', '#0c1a14'] },
  Coral: { light: ['#f8f4f4', '#ffffff', '#30131a', '#6e555b', '#dccdd0', '#c8283f', '#ffffff'], dark: ['#1e0e12', '#2c171c', '#fbeef0', '#c7a7ad', '#553039', '#ff8494', '#1e0e12'] },
  Plum: { light: ['#f5f3f7', '#ffffff', '#251434', '#635571', '#d3cadb', '#7a2fb0', '#ffffff'], dark: ['#170d20', '#231631', '#f5edfb', '#b8a5c7', '#46305a', '#d3a0f5', '#170d20'] },
  Graphite: { light: ['#f2f2f2', '#ffffff', '#171717', '#5c5c5c', '#cdcdcd', '#171717', '#ffffff'], dark: ['#111111', '#1d1d1d', '#f3f3f3', '#ababab', '#3d3d3d', '#f3f3f3', '#111111'] },
};
const NAMES = ['--bg', '--surface', '--text', '--muted', '--line', '--accent', '--on-accent'] as const;

/** Display and body faces. Each file exists in public/fonts, and falls back to a system face elsewhere. */
export const TYPES: Record<string, { display: string; body: string }> = {
  'Anybody and Schibsted': { display: "'Anybody Variable', 'Anybody', system-ui, sans-serif", body: "'Schibsted Grotesk Variable', 'Schibsted Grotesk', system-ui, sans-serif" },
  Archivo: { display: "'Archivo Variable', 'Archivo', system-ui, sans-serif", body: "'Archivo Variable', 'Archivo', system-ui, sans-serif" },
  'Fraunces and Figtree': { display: "'Fraunces Variable', 'Fraunces', Georgia, serif", body: "'Figtree Variable', 'Figtree', system-ui, sans-serif" },
  'Bricolage and Figtree': { display: "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, sans-serif", body: "'Figtree Variable', 'Figtree', system-ui, sans-serif" },
  Recursive: { display: "'Recursive Variable', 'Recursive', system-ui, sans-serif", body: "'Recursive Variable', 'Recursive', system-ui, sans-serif" },
  System: { display: 'system-ui, sans-serif', body: 'system-ui, sans-serif' },
};
export const CORNERS: Record<string, string> = { Square: '0px', Soft: '6px', Round: '14px' };
export const MOTION: Record<string, string> = { Normal: '1', Calm: '2', Quick: '0.5' };
export const DEFAULT_LOOK: Look = { palette: 'Key', dark: false, type: 'Anybody and Schibsted', corners: 'Square', motion: 'Normal' };

export function parse(path: string, source: string): Component {
  const [, category, id] = path.replaceAll('\\', '/').match(/([\w-]+)\/([\w-]+)\.html$/)!;
  const meta = source.match(/^<!--parallex\n([\s\S]*?)\n-->\n/);
  if (!meta) throw new Error(`${path} has no parallex header`);
  let html = source.slice(meta[0].length);
  const take = (tag: string) => { const m = html.match(new RegExp(`<${tag}>\\n?([\\s\\S]*?)\\n?</${tag}>\\n?`)); if (m) html = html.replace(m[0], ''); return m?.[1] ?? ''; };
  const css = take('style'), js = take('script');
  return { id: id!, category: category!, ...JSON.parse(meta[1]!), css, js, html: html.trim() };
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const css = (o: Option) => new RegExp(`(${escape(o.key)}:\\s*)([^;}]+)`);
const attr = (o: Option) => new RegExp(`(${escape(o.key)}=")([^"]*)`);
const at = (c: Component, o: Option) => o.key.startsWith('--') ? c.css.match(css(o)) : c.html.match(attr(o));

export function defaults(c: Component): Values {
  return Object.fromEntries(c.options.map((o) => {
    const found = at(c, o);
    if (!found) throw new Error(`${c.id}: option ${o.key} is not in the code`);
    return [o.key, found[2]!];
  }));
}

/** Writes the chosen option values into the code itself, so what is copied is what was seen. */
export function withValues(c: Component, values: Values): Component {
  const out = { ...c };
  for (const o of c.options) {
    const v = values[o.key];
    if (v === undefined) continue;
    if (o.key.startsWith('--')) out.css = out.css.replace(css(o), (_, a) => a + v);
    else out.html = out.html.replace(attr(o), (_, a) => a + v);
  }
  return out;
}

export function tokens(look: Look, only?: string): string {
  const p = PALETTES[look.palette]![look.dark ? 'dark' : 'light'], t = TYPES[look.type]!;
  const all: [string, string][] = [...NAMES.map((n, i): [string, string] => [n, p[i]!]), ['--radius', CORNERS[look.corners]!], ['--display', t.display], ['--body', t.body], ['--t', MOTION[look.motion]!]];
  return all.filter(([n]) => !only || new RegExp(`var\\(${n}\\b|'${n}'`).test(only)).map(([n, v]) => `  ${n}: ${v};`).join('\n');
}

const PAGE: Record<Component['layout'], string> = {
  center: 'body{display:grid;place-items:center;min-height:100vh;padding:24px 16px}',
  fill: '', scroll: '',
};

/** The three parts a person pastes into an existing page. */
export function parts(c: Component, look: Look) {
  return { css: `:root {\n${tokens(look, c.css + c.html + c.js)}\n}\n\n${c.css}`, html: c.html, js: c.js };
}

/** One file that runs by itself. `head` lets the site add its own fonts to previews. */
export function page(c: Component, look: Look, head = ''): string {
  const all = c.css + c.html + c.js;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${c.name}</title>${head}
<style>
:root {
  color-scheme: ${look.dark ? 'dark' : 'light'};
${tokens(look, all + 'var(--bg)var(--text)var(--body)')}
}
*, ::before, ::after { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.5 var(--body); }
${PAGE[c.layout]}
${c.css}
</style>
</head>
<body>
${c.html}${c.js ? `\n<script>\n${c.js}\n</script>` : ''}
</body>
</html>
`;
}

// --- Prompts -----------------------------------------------------------------

export const TOOLS = ['Claude Code', 'Codex', 'Gemini CLI', 'Antigravity', 'Cursor'] as const;
export type Tool = (typeof TOOLS)[number];
export const TOOL_NOTES: Record<Tool, { how: string; source: string }> = {
  'Claude Code': { how: 'Points at files with @, asks for a look around first, and ends with a check Claude can run itself.', source: 'https://code.claude.com/docs/en/best-practices' },
  Codex: { how: 'Uses the four parts OpenAI recommends: goal, context, constraints and done when.', source: 'https://developers.openai.com/codex/learn/best-practices' },
  'Gemini CLI': { how: 'Puts the file into the prompt with @path, so Gemini has its text from the start.', source: 'https://geminicli.com/docs/reference/commands' },
  Antigravity: { how: 'Hands the visual check to the browser subagent with /browser and asks for the evidence in a walkthrough.', source: 'https://antigravity.google/docs/commands/browser' },
  Cursor: { how: 'Comes as a project rule for .cursor/rules, attached by file pattern, plus a short message for the chat.', source: 'https://cursor.com/docs/rules' },
};

/** What a component promises, read from its own code instead of written by hand. */
export function facts(c: Component) {
  const all = c.css + c.html + c.js, out: string[] = [];
  const used = [...new Set(all.match(/var\(--(?:bg|surface|text|muted|line|accent|on-accent|radius|display|body|t)\b/g) ?? [])].map((m) => m.slice(4));
  if (used.length) out.push(`Colours, corners and type come from CSS variables: ${used.join(', ')}. Map them to the project's own tokens and keep no copied hex values.`);
  if (c.js) out.push(`The script starts every .px-${c.id} on the page by itself. In a framework, run it after mount and remove window listeners, timers and observers on unmount.`);
  if (/prefers-reduced-motion/.test(all)) out.push('It has a reduced-motion version. Keep it.');
  if (/onkeydown|'keydown'/.test(c.js)) out.push(`It works from the keyboard (${[...new Set(c.js.match(/Arrow(?:Left|Right|Up|Down)|Enter|Escape|Home|End/g) ?? [])].join(', ') || 'see the key handler'}). Keep those keys.`);
  if (/aria-|role=|\.role|<dialog|<label/.test(all)) out.push('Keep its roles, labels and live regions.');
  if (/IntersectionObserver/.test(c.js)) out.push('It stops working while it is off screen. Keep that.');
  return out;
}

export function prompt(tool: Tool, c: Component, values: Values = {}): string {
  const file = `parallex/${c.id}.html`, list = (x: string[]) => x.map((l) => `- ${l}`).join('\n');
  const chosen = c.options.filter((o) => values[o.key] !== undefined).map((o) => `${o.label}: ${values[o.key]}`);
  const rules = facts(c), set = chosen.length ? `\nChosen settings, already in the file: ${chosen.join(', ')}.` : '';
  const checks = ['It renders with no console errors at 375, 820 and 1280 px wide, without sideways scrolling.', ...(c.js ? ['Two copies on one page work independently.'] : []), 'The rest of the page looks the same as before.'];
  const what = `"${c.name}" (${c.category.replaceAll('-', ' ')}). ${c.purpose}.`;
  switch (tool) {
    case 'Claude Code': return `Add the component in @${file} to this project. It is ${what}${set}

First look at how existing components, styles and tokens are organised here, then follow that structure. If you are unsure where it belongs, ask me before writing.

How it works: ${c.how}

Keep these:
${list(rules)}

Check your work before you finish: run the project's type check and tests, open the page, and show me the output. It is done when:
${list(checks)}`;
    case 'Codex': return `Goal: Add the "${c.name}" component to this project. ${c.purpose}.

Context:
- Source: @${file} (self-contained HTML, CSS and JavaScript, class .px-${c.id})
- ${c.how}${set ? '\n-' + set.slice(1).replace(/^/, ' ') : ''}
- Follow AGENTS.md and the nearest existing component for structure and naming.

Constraints:
${list(rules)}
- Add no dependency. Change no unrelated file.

Done when:
${list(checks)}
- The project's lint, type check and tests pass.`;
    case 'Gemini CLI': return `@${file} @package.json

The first file is a finished component: ${what}${set}
Rewrite it as a component of this project, using the framework and versions in package.json and the conventions in GEMINI.md if there is one.

${c.how}

Rules:
${list(rules)}

Work in this order:
1. Say which files you will add or change, in one short list.
2. Write the component.
3. Use it once, where I can see it.
4. Run the build and fix anything it reports.

Finally, compare your version with the source file and list anything that behaves differently.`;
    case 'Antigravity': return `Add the component in @${c.id}.html to this workspace: ${what}${set}

${c.how}

${list(rules)}

Start with an implementation plan I can comment on. When it is built, run the app and verify it:

/browser Open the page with the new component. ${checks[0]}${/keyboard/.test(rules.join()) ? ' Use it with the keyboard only.' : ''} Take a screenshot at each width and read the console.

Put the screenshots, the console result and the list of changed files in the walkthrough.`;
    case 'Cursor': return `Save this as .cursor/rules/parallex-${c.id}.mdc:

---
description: How the ${c.name} component is built and what must not change
globs: "**/*${c.id}*"
alwaysApply: false
---

${c.how}

${list(rules)}

Then send this to Agent:

@${file} Build this component here: ${what}${set} Match the folder, naming and styling of the components next to it. Afterwards open it with @Browser and confirm:
${list(checks)}`;
  }
}

// --- React ---------------------------------------------------------------------

const TRACK = `/** Remembers what the component starts, so all of it stops when the component leaves the page. */
function track() {
  const off = new AbortController(), frames = new Set(), timers = new Set(), watching = [];
  const watched = (Base) => class extends Base { constructor(...a) { super(...a); watching.push(this); } };
  return {
    addEventListener: (type, run, o) => window.addEventListener(type, run, { ...(typeof o === 'object' ? o : { capture: !!o }), signal: off.signal }),
    requestAnimationFrame: (run) => { if (off.signal.aborted) return 0; const id = window.requestAnimationFrame((t) => { frames.delete(id); run(t); }); frames.add(id); return id; },
    setTimeout: (run, ms) => { const id = window.setTimeout(run, ms); timers.add(id); return id; },
    setInterval: (run, ms) => { const id = window.setInterval(run, ms); timers.add(id); return id; },
    IntersectionObserver: watched(window.IntersectionObserver), ResizeObserver: watched(window.ResizeObserver), MutationObserver: watched(window.MutationObserver),
    stop: () => { off.abort(); frames.forEach((id) => cancelAnimationFrame(id)); timers.forEach((id) => { clearTimeout(id); clearInterval(id); }); watching.forEach((w) => w.disconnect()); },
  };
}

`;
const camel = (s: string) => s.replace(/^(--|data-)/, '').replace(/-(\w)/g, (_, x: string) => x.toUpperCase());
const tick = (s: string) => s.replace(/[\\`]|\$\{/g, (m) => `\\${m}`);

/** The same markup, styles and script as a React component. Its options are props. Made from the source, so it cannot drift from the preview. */
export function react(c: Component, look: Look): string {
  const name = c.id.replace(/(^|-)(\w)/g, (_, __, x: string) => x.toUpperCase()), p = parts(c, look), values = defaults(c);
  const props = c.options.map((o) => `${camel(o.key)} = '${values[o.key]}'`).join(', '), names = c.options.map((o) => camel(o.key));
  const written = c.options.filter((o) => !o.key.startsWith('--')).map((o) => `.replace(/(${o.key}=")[^"]*/, (_, a) => a + ${camel(o.key)})`).join('');
  const vars = c.options.filter((o) => o.key.startsWith('--')).map((o) => `    host.current.querySelector('.px-${c.id}').style.setProperty('${o.key}', ${camel(o.key)});\n`).join('');
  const script = c.js.replaceAll('document.querySelectorAll(', 'host.current.querySelectorAll('), used = ['addEventListener', 'requestAnimationFrame', 'setTimeout', 'setInterval', 'IntersectionObserver', 'ResizeObserver', 'MutationObserver'].filter((w) => new RegExp(`(?<![.\\w])${w}\\b`).test(script));
  const effect = c.js || vars;
  return `import { ${effect ? 'useEffect, ' : ''}useMemo${effect ? ', useRef' : ''} } from 'react';

const css = \`${tick(p.css)}\`;

const markup = \`${tick(p.html)}\`;

${used.length ? TRACK : ''}/** ${c.purpose}. ${c.how.replaceAll('*/', '* /')} */
export default function ${name}(${props ? `{ ${props} }` : ''}) {
  ${effect ? 'const host = useRef(null);\n  ' : ''}const html = useMemo(() => ({ __html: markup${written} }), [${names.filter((n) => written.includes(`+ ${n})`)).join(', ')}]);
${effect ? `  useEffect(() => {
    host.current.innerHTML = html.__html; // a fresh start each time, also in strict mode
${vars}${used.length ? `    const { ${used.join(', ')}, stop } = track();\n` : ''}${script.split('\n').map((l) => l && `    ${l}`).join('\n')}
${used.length ? '    return stop;\n' : ''}  }, [html${names.length ? `, ${names.join(', ')}` : ''}]);
` : ''}  return <><style dangerouslySetInnerHTML={{ __html: css }} /><div ${effect ? 'ref={host} ' : ''}style={{ display: 'contents' }} dangerouslySetInnerHTML={html} /></>;
}
`;
}

// --- A look as files -------------------------------------------------------------

const light = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }) as [number, number, number]; return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p) as [number, number]; return (x + .05) / (y + .05); };
const blend = (a: string, b: string, t: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;
/** A whole palette from one colour. The colour itself is never changed, only what stands on it and around it. */
export function derive(hex: string): { light: Tokens; dark: Tokens } {
  const on = contrast(hex, '#ffffff') > contrast(hex, '#000000') ? '#ffffff' : '#000000', dark = (t: number) => blend('#000000', hex, t), pale = (t: number) => blend('#ffffff', hex, t);
  return { light: [pale(.05), '#ffffff', dark(.1), dark(.38), pale(.24), hex, on], dark: [dark(.07), dark(.14), pale(.05), pale(.32), dark(.36), hex, on] };
}

const ROLES: [token: string, role: string, use: string][] = [
  ['background', '--bg', 'the page'], ['surface', '--surface', 'cards, fields and panels'], ['on-surface', '--text', 'text, icons and 2 px borders'], ['muted', '--muted', 'second-level text'],
  ['outline', '--line', 'dividers inside a surface'], ['primary', '--accent', 'the main action and the one thing that matters'], ['on-primary', '--on-accent', 'text on primary'],
];
const set = (look: Look) => tokens(look).split('\n').map((l) => l.trim());

/** Paste this once. Every component then follows it. */
export function cssFile(look: Look): string {
  const colours = (dark: boolean) => set({ ...look, dark }).slice(0, 7), first = look.dark ? 'dark' : 'light', other = look.dark ? 'light' : 'dark';
  return `/* Parallex look: ${look.palette}, ${look.type}, ${look.corners.toLowerCase()} corners, ${look.motion.toLowerCase()} motion */
:root {
  color-scheme: ${first};
${set(look).map((l) => `  ${l}`).join('\n')}
}

/* Set data-theme="${other}" on <html>, or on any part of a page, for the other half */
[data-theme='${other}'] {
  color-scheme: ${other};
${colours(!look.dark).map((l) => `  ${l}`).join('\n')}
}
`;
}

/** For Tailwind CSS 4: the same variables, and utilities such as bg-page, text-ink and rounded-look that read them. */
export function tailwindFile(look: Look): string {
  const names: [string, string][] = [['page', '--bg'], ['surface', '--surface'], ['ink', '--text'], ['muted', '--muted'], ['line', '--line'], ['accent', '--accent'], ['on-accent', '--on-accent']];
  return `@import 'tailwindcss';\n\n@theme inline {\n${names.map(([n, v]) => `  --color-${n}: var(${v});`).join('\n')}\n  --radius-look: var(--radius);\n  --font-display: var(--display);\n  --font-body: var(--body);\n}\n\n${cssFile(look)}`;
}

/** Design tokens in the format of the Design Tokens Community Group, for Figma plugins and token tools. */
export function tokenFile(look: Look): string {
  const p = PALETTES[look.palette]!, family = (s: string) => s.split(',').map((f) => f.trim().replaceAll("'", ''));
  const colour = (hex: string) => ({ $type: 'color', $value: { colorSpace: 'srgb', components: [1, 3, 5].map((i) => +(parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4)), hex } });
  const half = (m: 'light' | 'dark') => Object.fromEntries(ROLES.map(([name], i) => [name, colour(p[m][i]!)]));
  return `${JSON.stringify({ color: { light: half('light'), dark: half('dark') }, radius: { $type: 'dimension', $value: { value: parseFloat(CORNERS[look.corners]!), unit: 'px' } }, font: { display: { $type: 'fontFamily', $value: family(TYPES[look.type]!.display) }, body: { $type: 'fontFamily', $value: family(TYPES[look.type]!.body) } }, duration: { press: { $type: 'duration', $value: { value: 160 * +MOTION[look.motion]!, unit: 'ms' } }, move: { $type: 'duration', $value: { value: 600 * +MOTION[look.motion]!, unit: 'ms' } } } }, null, 2)}\n`;
}

/** The same look for coding agents, in the open DESIGN.md format: https://github.com/google-labs-code/design.md */
export function designFile(look: Look, site: string): string {
  const p = PALETTES[look.palette]!, mode = look.dark ? 'dark' : 'light', other = look.dark ? 'light' : 'dark', now = p[mode], type = TYPES[look.type]!, corner = CORNERS[look.corners]!, speed = +MOTION[look.motion]!, ms = (n: number) => `${Math.round(n * speed)}ms`;
  const family = (s: string) => s.split(',')[0]!.replaceAll("'", '').replace(' Variable', ''), head = family(type.display), text = family(type.body), ratio = (a: number, b: number) => contrast(now[a]!, now[b]!).toFixed(1);
  const q = (v: string) => JSON.stringify(v), font = (name: string, f: string, size: string, weight: number, line: string, space = '0em') => `  ${name}:\n    fontFamily: ${q(f)}\n    fontSize: ${size}\n    fontWeight: ${weight}\n    lineHeight: ${line}\n    letterSpacing: ${space}`;
  return `---
version: alpha
name: ${q(`${look.palette} by Parallex`)}
description: ${q(`${look.type}, ${look.corners.toLowerCase()} corners, ${look.motion.toLowerCase()} motion, ${mode} first`)}
colors:
${ROLES.map(([name], i) => `  ${name}: ${q(now[i]!)}`).join('\n')}
  ${other}:
${ROLES.map(([name], i) => `    ${name}: ${q(p[other][i]!)}`).join('\n')}
typography:
${[font('display', head, '96px', 800, '0.9', '-0.03em'), font('headline', head, '40px', 800, '1', '-0.02em'), font('body', text, '17px', 400, '1.5'), font('label', text, '16px', 650, '1.2')].join('\n')}
rounded:
  control: ${corner}
  card: ${corner}
spacing:
  xs: 8px
  sm: 16px
  md: 24px
  lg: 48px
  xl: 96px
motion:
  press:
    duration: ${ms(160)}
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  enter:
    duration: ${ms(300)}
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  move:
    duration: ${ms(600)}
    timingFunction: cubic-bezier(0.77, 0, 0.175, 1)
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.card}"
    padding: "{spacing.md}"
  card-note:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: 48px
  divider:
    backgroundColor: "{colors.outline}"
    height: 1px
  page-${other}:
    backgroundColor: "{colors.${other}.background}"
    textColor: "{colors.${other}.on-surface}"
  card-${other}:
    backgroundColor: "{colors.${other}.surface}"
    textColor: "{colors.${other}.muted}"
  button-primary-${other}:
    backgroundColor: "{colors.${other}.primary}"
    textColor: "{colors.${other}.on-primary}"
  divider-${other}:
    backgroundColor: "{colors.${other}.outline}"
    height: 1px
---

# ${look.palette} by Parallex

## Overview

Flat, exact and confident. One strong colour does the talking and everything else stays out of its way. Depth comes from real layers that move at different speeds, never from soft shadows or gradients. Headlines are very large, everything else is small, and there is little in between.

## Colors

Name colours by their job, not by how they look. Each job is also a CSS variable.

${ROLES.map(([name, v, use], i) => `- **${name}** (\`${v}\`, ${now[i]}): ${use}.`).join('\n')}

Text on the background has a contrast of ${ratio(2, 0)} to 1, second-level text ${ratio(3, 0)} to 1, and text on primary ${ratio(6, 5)} to 1. The ${other} set has the same names.

## Typography

${head} for headlines${head === text ? ' and for reading' : `, ${text} for reading`}. Set headlines tight and in sentence case. Keep lines of text under 70 characters. Use tabular figures wherever numbers change or line up.

## Layout

Work on a grid of 12 columns with 24 px between them, 16 px on phones. Leave a lot of space around one thing, then put many things close together. Controls are at least 44 px high.

## Elevation & Depth

No blurred shadows. A layer above another has a 2 px border in on-surface, or a flat, hard-edged shade on the layer below.

## Shapes

${corner === '0px' ? 'Corners are square, on everything from buttons to pictures.' : `Corners are ${corner} on controls, cards and pictures alike.`} Circles are for things that are round, such as records, dials and faces.

## Motion

Move things that answer a person. Buttons shrink to 97% while pressed. Things people drag follow with a spring and keep their speed when let go. Animate only transform and opacity. With \`prefers-reduced-motion: reduce\`, keep the change and drop the travel. All durations follow \`--t\`, which is ${speed} here.

## Components

Every component is one HTML file with its own styles and script, and reads the variables above. Start from these: [event ticket](${site}/c/event-ticket/), [slat type](${site}/c/slat-type/), [step form](${site}/c/step-form/), [command palette](${site}/c/command-palette/). All of them: ${site}/library/

## Do's and Don'ts

- Do use primary once per view.
- Do write what a button does: "Save changes", not "Submit".
- Do give every control a visible focus ring, 3 px and offset by 3 px.
- Don't add a second accent colour.
- Don't use gradients in text, glass panels, or glows.
- Don't use a native dropdown where a few visible choices fit.
`;
}
