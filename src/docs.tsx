import { useEffect, useRef, useState } from 'preact/hooks';
import { DEFAULT_LOOK, parts, PALETTES, TOOL_NOTES, TOOLS, type Component } from './core';
import { load, Frame } from './preview';
import { ENTRIES } from './site';
import { Copy, Link } from './ui';

const PARTS = [['start', 'Start'], ['inside', 'What is in a file'], ['look', 'The look'], ['react', 'React'], ['tools', 'Coding tools'], ['access', 'Access and motion'], ['add', 'Add a component'], ['limits', 'Limits'], ['licences', 'Licences']] as const;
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

export function Docs() {
  const [ticket, setTicket] = useState<Component>(), [at, setAt] = useState('start'), entry = ENTRIES.find((e) => e.id === 'event-ticket')!, css = ENTRIES.filter((e) => !e.script).length, list = useRef<HTMLElement>(null);
  useEffect(() => { load(entry).then(setTicket, () => undefined); }, []);
  useEffect(() => { // the last heading above the upper fifth of the window, or the very last part at the end of the page
    const parts = [...document.querySelectorAll<HTMLElement>('main.docs section[id]')], look = () => setAt(innerHeight + scrollY > document.documentElement.scrollHeight - 40 ? parts.at(-1)!.id : (parts.findLast((s) => s.getBoundingClientRect().top < innerHeight * .2) ?? parts[0]!).id);
    addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); look(); return () => { removeEventListener('scroll', look); removeEventListener('resize', look); };
  }, []);
  // On a phone the list is one row, so it follows the reader.
  useEffect(() => { const bar = list.current, now = bar?.querySelector<HTMLElement>('[aria-current]'); if (bar && now) bar.scrollLeft = now.offsetLeft - 16; }, [at]);
  const p = ticket && parts(ticket, DEFAULT_LOOK);
  return <main id="main" tabIndex={-1} class="docs">
    <nav ref={list} aria-label="On this page"><ol>{PARTS.map(([id, name]) => <li key={id}><a href={`#${id}`} aria-current={at === id ? 'location' : undefined}>{name}</a></li>)}</ol></nav>
    <div>
      <h1>Copy one file. It works.</h1>
      <section id="start"><h2>Start</h2>
        <ol class="steps"><li><b>Find a piece.</b> Open the <Link to="/library/">library</Link>, or press Ctrl K anywhere (⌘K on a Mac).</li><li><b>Change it.</b> Move its controls until it is right. The line that changes is marked in the code.</li><li><b>Take it.</b> “One file” runs by itself: save it as HTML and open it. For a page you already have, copy HTML, CSS and JavaScript separately and put the script at the end.</li></ol>
        <div class="example"><div class="live"><Frame entry={entry} look={DEFAULT_LOOK} title="Event ticket, live" live /></div>{p && <><pre tabIndex={0} aria-label="The HTML of the event ticket"><code>{p.html.replace(/<svg[\s\S]*?<\/svg>/, '<svg … />')}</code></pre><Copy text={() => p.html} what="HTML" /></>}</div></section>
      <section id="inside"><h2>What is in a file</h2><p>Every class starts with <code>px-</code> and the name of the component, so styles stay inside it. The script finds every copy on the page and starts each one separately. Nothing is loaded from anywhere.</p><p>{css} of the {ENTRIES.length} components need no script at all. You can <Link to="/library/?does=No+script">see only those</Link>.</p></section>
      <section id="look"><h2>The look</h2><p>Components take their colours, corners, type and pace from CSS variables. Set them once for the whole page, or make your own set in the <Link to="/studio/">Studio</Link>.</p>
        <table><thead><tr><th scope="col">Variable</th><th scope="col">Used for</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead><tbody>{ROLES.map(([name, use], i) => <tr key={name}><th scope="row"><code>{name}</code></th><td>{use}</td>{(['light', 'dark'] as const).map((m) => <td key={m}><i style={{ background: PALETTES.Key![m][i] }} /><code>{PALETTES.Key![m][i]}</code></td>)}</tr>)}
          <tr><th scope="row"><code>--radius</code></th><td>Corners</td><td colSpan={2}><code>0px</code></td></tr><tr><th scope="row"><code>--display</code>, <code>--body</code></th><td>Headlines and reading text</td><td colSpan={2}>Anybody, Schibsted Grotesk</td></tr><tr><th scope="row"><code>--t</code></th><td>Pace. 2 is half speed</td><td colSpan={2}><code>1</code></td></tr></tbody></table>
        <p>The files name their typefaces but do not contain them. Install the typeface or load it yourself. Without it, the visitor's system typeface is used and widths change a little.</p></section>
      <section id="react"><h2>React</h2><p>Each component page has a React tab. The code comes from the same source as the preview, the options are props, and everything the component started stops when it unmounts. You need React 18 or newer.</p><p>Slat type, Paper relief and Record crate also have versions written by hand in TypeScript that take your own content.</p></section>
      <section id="tools"><h2>Coding tools</h2><p>Every component comes with a prompt for each of these. It names the file, what to keep and how to check the result.</p><dl>{TOOLS.map((t) => <div key={t}><dt>{t}</dt><dd>{TOOL_NOTES[t].how} <a href={TOOL_NOTES[t].source}>Source</a></dd></div>)}</dl><p>For a whole project, export a <code>DESIGN.md</code> from the <Link to="/studio/">Studio</Link>. It is an <a href="https://github.com/google-labs-code/design.md">open format</a>, still in alpha, that agents read before they design.</p></section>
      <section id="access"><h2>Access and motion</h2><p>Every component is checked by itself, in light and dark, with the axe accessibility rules and at 320, 375, 820 and 1280 px. An automatic check finds many problems, not all of them, so test your finished page with a keyboard and a screen reader.</p><p>People who ask their system for less motion get a calm version of everything that travels or spins. Clocks and progress keep running, because there the change is the content. Canvas and shader pieces stop drawing while they are off screen, and the shaders fall back to plain colours or text without WebGL.</p></section>
      <section id="add"><h2>Add a component</h2><p>A component is one file in <code>library/group/name.html</code>: a header, then style, markup and script. Add its poster to <code>src/stages.ts</code>.</p><pre tabIndex={0} aria-label="A component file"><code>{HEADER}</code></pre><p>Then run the checks. The first opens the copied code of every component in an empty folder with the network off.</p><pre tabIndex={0} aria-label="Commands"><code>{'npm install\nnpx playwright install chromium\nnpm run check -- event-ticket\nnpm test'}</code></pre></section>
      <section id="limits"><h2>Limits</h2><ul><li>Made for current versions of Chrome, Edge, Firefox and Safari. The automatic tests run in Chromium only.</li><li>Forms show their states but send nothing. Connect them to your own server.</li><li>Names, numbers and places in the examples are made up.</li><li>Your look, saved pieces and sound setting stay in this browser. There is no account and no tracking.</li></ul></section>
      <section id="licences"><h2>Licences</h2><p>The components and this site are under the MIT licence. Use them in anything, with or without credit. All pictures are drawn in code for this library.</p><p>The typefaces Anybody, Schibsted Grotesk, Martian Mono, Archivo, Bricolage Grotesque, Figtree, Fraunces and Recursive are under the SIL Open Font License 1.1. The site is built with Preact, under the MIT licence.</p></section>
    </div></main>;
}
