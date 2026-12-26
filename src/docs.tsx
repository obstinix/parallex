import { useEffect, useRef, useState } from 'preact/hooks';
import { cssFile, DEFAULT_LOOK, page, parts, PALETTES, react, tailwindFile, TOOL_NOTES, TOOLS, withValues, type Component } from './core';
import { faces } from 'virtual:index';
import { load, Frame } from './preview';
import { ENTRIES } from './site';
import { Copy, Link } from './ui';

const CHAPTERS: [string, [id: string, name: string][]][] = [
  ['Begin', [['start', 'Start'], ['first', 'Your first page'], ['inside', 'What is in a file']]],
  ['Use', [['look', 'The look'], ['options', 'Options'], ['tailwind', 'Tailwind'], ['react', 'React'], ['tools', 'Coding tools']]],
  ['Know', [['keys', 'Shortcuts'], ['access', 'Access and motion'], ['speed', 'Size and speed'], ['trouble', 'When something is off']]],
  ['Make', [['add', 'Add a component'], ['limits', 'Limits'], ['licences', 'Licences']]],
];
const ROLES = [['--bg', 'The page'], ['--surface', 'Cards, fields and panels'], ['--text', 'Text, icons and borders'], ['--muted', 'Second-level text'], ['--line', 'Dividers inside a surface'], ['--accent', 'The main action'], ['--on-accent', 'Text on the accent']];
const HEADER = `<!--parallex
{
  "name": "Event ticket",
  "purpose": "Holds the details of a booking in the form people expect",
  "how": "The notches are cut with a CSS mask, so any background shows through.",
  "tags": ["ticket", "event"],
  "layout": "center",
  "options": [{ "key": "--notch", "label": "Notch", "min": 6, "max": 24, "step": 1, "unit": "px" }]
}
-->
<style> .px-event-ticket { … } </style>
<article class="px-event-ticket"> … </article>
<script>
document.querySelectorAll('.px-event-ticket').forEach((root) => { … });
</script>`;

/** Code with its name and its own copy button. */
function Block({ name, code, tall }: { name: string; code: string; tall?: boolean }) {
  return <figure class={`block${tall ? ' tall' : ''}`}><figcaption><code>{name}</code><Copy text={code} what="code" /></figcaption><pre tabIndex={0} aria-label={name}><code>{code}</code></pre></figure>;
}
const KEYS: [string, string][] = [['Ctrl K, or ⌘K', 'Find a component from any page'], ['/', 'Go to the search in the library'], ['← and →', 'The previous or next component'], ['Space, held', 'Compare with the house look, on the button in the Studio'], ['Esc', 'Close whatever is open']];
/** The page that the second chapter builds: two components, their styles and their scripts, in one file. */
function firstPage(ticket: Component, stepper: Component, palette: string) {
  return page({ ...ticket, id: 'first', name: 'Night of Short Films', css: `.booking { display: grid; justify-items: center; gap: 28px; width: 100%; }\n${ticket.css}\n${stepper.css}`, html: `<main class="booking">\n${ticket.html}\n${stepper.html}\n</main>`, js: [ticket.js, stepper.js].filter(Boolean).join('\n') }, { ...DEFAULT_LOOK, palette });
}

export function Docs() {
  const [ticket, setTicket] = useState<Component>(), [stepper, setStepper] = useState<Component>(), [at, setAt] = useState('start'), [palette, setPalette] = useState('Key'), [notch, setNotch] = useState('14px'), entry = ENTRIES.find((e) => e.id === 'event-ticket')!, small = [...ENTRIES].sort((a, b) => a.bytes - b.bytes), middle = small[Math.floor(small.length / 2)]!, css = ENTRIES.filter((e) => !e.script).length, list = useRef<HTMLElement>(null);
  useEffect(() => { load(entry).then(setTicket, () => undefined); load(ENTRIES.find((e) => e.id === 'number-stepper')!).then(setStepper, () => undefined); }, []);
  useEffect(() => { // the last heading above the upper fifth of the window, or the very last part at the end of the page
    const parts = [...document.querySelectorAll<HTMLElement>('main.docs section[id]')], look = () => setAt(parts.at(-1)!.getBoundingClientRect().bottom < innerHeight ? parts.at(-1)!.id : (parts.findLast((s) => s.getBoundingClientRect().top < innerHeight * .2) ?? parts[0]!).id);
    addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); look(); return () => { removeEventListener('scroll', look); removeEventListener('resize', look); };
  }, []);
  // On a phone the list is one row, so it follows the reader.
  useEffect(() => { const bar = list.current, now = bar?.querySelector<HTMLElement>('[aria-current]'); if (bar && now) bar.scrollLeft = now.offsetLeft - 16; }, [at]);
  const p = ticket && parts(ticket, DEFAULT_LOOK), whole = ticket && stepper && firstPage(ticket, stepper, palette);
  const swatches = <div class="tabs" role="group" aria-label="Palette of the example">{['Key', 'Paper', 'Cobalt', 'Marigold', 'Fern', 'Coral'].map((n) => <button key={n} aria-pressed={n === palette} onClick={() => setPalette(n)}>{n}</button>)}</div>;
  return <main id="main" tabIndex={-1} class="docs">
    <nav ref={list} aria-label="On this page"><ol>{CHAPTERS.map(([title, all]) => <li key={title}><b>{title}</b><ol>{all.map(([id, name]) => <li key={id}><a href={`#${id}`} aria-current={at === id ? 'location' : undefined}>{name}</a></li>)}</ol></li>)}</ol></nav>
    <div>
      <h1>Copy one file. It works.</h1>
      <ul class="ways"><li><a href="#first"><b>Build a page</b><span>Two components in one file</span></a></li><li><a href="#look"><b>Make it yours</b><span>Change every piece with a few variables</span></a></li><li><a href="#react"><b>Use React</b><span>The same component, with props</span></a></li></ul>
      <section id="start"><h2>Start</h2>
        <ol class="steps"><li><b>Find a piece.</b> Open the <Link to="/library/">library</Link>, or press Ctrl K anywhere (⌘K on a Mac).</li><li><b>Change it.</b> Move its controls until it is right. The line that changes is marked in the code.</li><li><b>Take it.</b> “One file” runs by itself: save it as HTML and open it. For a page you already have, copy HTML, CSS and JavaScript separately and put the script at the end.</li></ol>
        <div class="example"><div class="live"><Frame entry={entry} look={DEFAULT_LOOK} title="Event ticket, live" live /></div>{p && <><pre tabIndex={0} aria-label="The HTML of the event ticket"><code>{p.html.replace(/<svg[\s\S]*?<\/svg>/, '<svg … />')}</code></pre><Copy text={() => p.html} what="HTML" /></>}</div></section>
      <section id="first"><h2>Your first page</h2><p>Put two components on one page: a ticket and a counter for the seats. Their styles go in one <code>style</code> element, their markup in <code>main</code>, and their scripts at the end. Class names never clash, so the order does not matter.</p>
        <div class="pair"><div><p class="result">The result, live</p><div class="live">{whole && <iframe title="Your first page, live" srcdoc={whole.replace('<style>', `<style>${faces}</style><style>`)} />}</div>{swatches}</div>{whole && <Block name="index.html" code={whole} tall />}</div>
        <p>This is the whole file. Save it, open it, and it runs without a server.</p></section>
      <section id="inside"><h2>What is in a file</h2><p>Every class starts with <code>px-</code> and the name of the component, so styles stay inside it. The script finds every copy on the page and starts each one separately. Nothing is loaded from anywhere.</p><p>{css} of the {ENTRIES.length} components need no script at all. You can <Link to="/library/?does=No+script">see only those</Link>.</p></section>
      <section id="look"><h2>The look</h2><p>Components take their colours, corners, type and pace from CSS variables. Set them once for the whole page, or make your own set in the <Link to="/studio/">Studio</Link>.</p>{swatches}<Block name="parallex.css" code={cssFile({ ...DEFAULT_LOOK, palette })} /><p>For a part of the page in the other half, light or dark, add <code>data-theme</code> to any element. Everything inside follows.</p>
        <table><thead><tr><th scope="col">Variable</th><th scope="col">Used for</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead><tbody>{ROLES.map(([name, use], i) => <tr key={name}><th scope="row"><code>{name}</code></th><td>{use}</td>{(['light', 'dark'] as const).map((m) => <td key={m}><i style={{ background: PALETTES.Key![m][i] }} /><code>{PALETTES.Key![m][i]}</code></td>)}</tr>)}
          <tr><th scope="row"><code>--radius</code></th><td>Corners</td><td colSpan={2}><code>0px</code></td></tr><tr><th scope="row"><code>--display</code>, <code>--body</code></th><td>Headlines and reading text</td><td colSpan={2}>Anybody, Schibsted Grotesk</td></tr><tr><th scope="row"><code>--t</code></th><td>Pace. 2 is half speed</td><td colSpan={2}><code>1</code></td></tr></tbody></table>
        <p>The files name their typefaces but do not contain them. Install the typeface or load it yourself. Without it, the visitor's system typeface is used and widths change a little.</p></section>
      <section id="options"><h2>Options</h2><p>{ENTRIES.filter((e) => e.options.length).length} components have options. Each is either a CSS variable or a <code>data-</code> attribute on the outermost element, so you can also change it in your own code.</p>
        <div class="pair"><div><div class="live"><Frame entry={entry} look={DEFAULT_LOOK} values={{ '--notch': notch }} title="Event ticket with a notch you choose" /></div><label class="slider"><span>Notch<b>{notch}</b></span><input type="range" min={6} max={24} step={1} value={parseFloat(notch)} aria-valuetext={notch} onInput={(e) => setNotch(`${e.currentTarget.value}px`)} /></label></div>
          <Block name="your-page.css" code={`/* every ticket on the page */\n.px-event-ticket {\n  --notch: ${notch};\n}`} /></div></section>
      <section id="tailwind"><h2>Tailwind</h2><p>With Tailwind CSS 4, give your own classes the same variables. The components keep working as they are, and what you build around them matches.</p><Block name="app.css" code={tailwindFile({ ...DEFAULT_LOOK, palette }).split('\n\n').slice(0, 2).join('\n\n')} /><p>Then write <code>bg-surface text-ink rounded-look</code>. The <Link to="/studio/">Studio</Link> exports this file with your look in it.</p></section>
      <section id="react"><h2>React</h2><p>Each component page has a React tab. The code comes from the same source as the preview, the options are props, and everything the component started stops when it unmounts. You need React 18 or newer.</p><p>Slat type, Paper relief and Record crate also have versions written by hand in TypeScript that take your own content.</p>{ticket && <Block name="EventTicket.tsx" code={react(withValues(ticket, {}), DEFAULT_LOOK)} tall />}</section>
      <section id="tools"><h2>Coding tools</h2><p>Every component comes with a prompt for each of these. It names the file, what to keep and how to check the result.</p><dl>{TOOLS.map((t) => <div key={t}><dt>{t}</dt><dd>{TOOL_NOTES[t].how} <a href={TOOL_NOTES[t].source}>Source</a></dd></div>)}</dl><p>For a whole project, export a <code>DESIGN.md</code> from the <Link to="/studio/">Studio</Link>. It is an <a href="https://github.com/google-labs-code/design.md">open format</a>, still in alpha, that agents read before they design.</p></section>
      <section id="keys"><h2>Shortcuts</h2><table><tbody>{KEYS.map(([k, what]) => <tr key={k}><th scope="row"><kbd>{k}</kbd></th><td>{what}</td></tr>)}</tbody></table></section>
      <section id="access"><h2>Access and motion</h2><p>Every component is checked by itself, in light and dark, with the axe accessibility rules and at 320, 375, 820 and 1280 px. An automatic check finds many problems, not all of them, so test your finished page with a keyboard and a screen reader.</p><p>People who ask their system for less motion get a calm version of everything that travels or spins. Clocks and progress keep running, because there the change is the content. Canvas and shader pieces stop drawing while they are off screen, and the shaders fall back to plain colours or text without WebGL.</p></section>
      <section id="speed"><h2>Size and speed</h2><p>The smallest component is <Link to={`/c/${small[0]!.id}/`}>{small[0]!.name}</Link> at {(small[0]!.bytes / 1000).toFixed(1)} KB, and the largest is <Link to={`/c/${small.at(-1)!.id}/`}>{small.at(-1)!.name}</Link> at {(small.at(-1)!.bytes / 1000).toFixed(1)} KB. Half of them are under {(Math.ceil(middle.bytes / 100) / 10).toFixed(1)} KB. That is before compression, with nothing else to load.</p><p>Shaders and large canvases cost more to draw than to download. Use one per screen.</p></section>
      <section id="trouble"><h2>When something is off</h2><dl class="faults">
        <div><dt>Nothing moves</dt><dd>Check that the script is after the markup, or at the end of the page. Then check whether your system asks for less motion.</dd></div>
        <div><dt>The colours are missing</dt><dd>The variables are not set. Copy them from “One file”, or paste the CSS file from the <Link to="/studio/">Studio</Link>.</dd></div>
        <div><dt>The type looks different</dt><dd>The typeface is not installed. The file names it but does not contain it.</dd></div>
        <div><dt>It appears after the page has loaded</dt><dd>Scripts start the copies that exist when they run. If you add markup later, run the script again for the new part, or use the React version.</dd></div>
        <div><dt>My own styles leak in</dt><dd>Broad rules such as <code>button {'{ … }'}</code> also reach components. Limit them to your own classes.</dd></div></dl></section>
      <section id="add"><h2>Add a component</h2><p>A component is one file in <code>library/group/name.html</code>: a header, then style, markup and script. Add its poster to <code>src/stages.ts</code>.</p><Block name="library/cards/event-ticket.html" code={HEADER} /><p>Then run the checks. The first opens the copied code of every component in an empty folder with the network off.</p><Block name="terminal" code={'npm install\nnpx playwright install chromium\nnpm run check -- event-ticket\nnpm test'} /></section>
      <section id="limits"><h2>Limits</h2><ul><li>Made for current versions of Chrome, Edge, Firefox and Safari. The automatic tests run in Chromium only.</li><li>Forms show their states but send nothing. Connect them to your own server.</li><li>Names, numbers and places in the examples are made up.</li><li>Your look, saved pieces and sound setting stay in this browser. There is no account and no tracking.</li></ul></section>
      <section id="licences"><h2>Licences</h2><p>The components and this site are under the MIT licence. Use them in anything, with or without credit. All pictures are drawn in code for this library.</p><p>The typefaces Anybody, Schibsted Grotesk, Martian Mono, Archivo, Bricolage Grotesque, Figtree, Fraunces and Recursive are under the SIL Open Font License 1.1. The site is built with Preact, under the MIT licence.</p></section>
    </div></main>;
}
