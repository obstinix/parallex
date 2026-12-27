<p align="center"><a href="https://parallex-v3.vercel.app"><img src="assets/readme/banner.webp" width="100%" alt="Parallex: a finished page pulled apart into its layers, in front of the wordmark"></a></p>

<h1 align="center">Parallex</h1>

<p align="center"><b>326 interface components and visual effects you can see, change, copy and rebuild.</b><br>Plain HTML, CSS and JavaScript. One file each. The code you copy is the code you saw.</p>

<p align="center">
<a href="https://github.com/obstinix/parallex/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/obstinix/parallex/ci.yml?branch=main&style=flat-square&label=checks" alt="Automatic checks"></a>
<a href="https://parallex-v3.vercel.app"><img src="https://img.shields.io/website?url=https%3A%2F%2Fparallex-v3.vercel.app&style=flat-square&label=site" alt="Site status"></a>
<a href="LICENSE"><img src="https://img.shields.io/github/license/obstinix/parallex?style=flat-square&label=licence&color=00b140" alt="MIT licence"></a>
<a href="https://github.com/obstinix/parallex/commits/main"><img src="https://img.shields.io/github/last-commit/obstinix/parallex?style=flat-square&color=00b140" alt="Last commit"></a>
<a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contributions-welcome-00b140?style=flat-square" alt="Contributions welcome"></a>
</p>

<p align="center">
<a href="https://www.typescriptlang.org"><img src="https://img.shields.io/github/package-json/dependency-version/obstinix/parallex/dev/typescript?style=flat-square&logo=typescript&logoColor=white&label=TypeScript&color=000000" alt="TypeScript version"></a>
<a href="https://preactjs.com"><img src="https://img.shields.io/github/package-json/dependency-version/obstinix/parallex/preact?style=flat-square&logo=preact&logoColor=white&label=Preact&color=000000" alt="Preact version"></a>
<a href="https://vite.dev"><img src="https://img.shields.io/github/package-json/dependency-version/obstinix/parallex/dev/vite?style=flat-square&logo=vite&logoColor=white&label=Vite&color=000000" alt="Vite version"></a>
<a href="https://playwright.dev"><img src="https://img.shields.io/github/package-json/dependency-version/obstinix/parallex/dev/%40playwright%2Ftest?style=flat-square&label=Playwright&color=000000" alt="Playwright version"></a>
<a href="https://github.com/dequelabs/axe-core"><img src="https://img.shields.io/github/package-json/dependency-version/obstinix/parallex/dev/axe-core?style=flat-square&label=axe-core&color=000000" alt="axe-core version"></a>
</p>

<p align="center"><a href="https://parallex-v3.vercel.app"><b>Open the site</b></a> | <a href="docs/gallery.md">Gallery</a> | <a href="#how-to-use">How to use</a> | <a href="#research">Research</a> | <a href="CONTRIBUTING.md">Contributing</a></p>

## Contents

| Use it | Understand it | Work on it |
|---|---|---|
| [Overview](#overview) | [How it works](#how-it-works) | [Run it yourself](#run-it-yourself) |
| [How to use](#how-to-use) | [Tech stack](#tech-stack) | [Project structure](#project-structure) |
| [Components](#components) | [Research](#research) | [Contributing](#contributing) |
| [Theming](#theming) | [Limits](#limits) | [Hosting](#hosting) |
| [React](#react) and [coding tools](#coding-tools) | [References](#references) | [Licences](#licences) |

## Overview

Parallex is a library for people who build interfaces and want to start from something with character. You find a piece, move its controls until it is right, and take the code. A single function makes both the preview and the code, so what you copy is what you saw.

| <a href="https://parallex-v3.vercel.app"><img src="assets/readme/opening.webp" alt="The opening with the Cards plate opened, beside its option and its code"></a> | <a href="https://parallex-v3.vercel.app/library/"><img src="assets/readme/library.webp" alt="The library: large live previews under a search field"></a> |
|---|---|
| **Opening.** A real page in five plates. Turn it, open a plate, use what is on it. | **Library.** Live previews with search, filters and saved pieces. |
| <a href="https://parallex-v3.vercel.app/c/event-ticket/"><img src="assets/readme/component.webp" alt="A component page: an event ticket on a large stage"></a> | <a href="https://parallex-v3.vercel.app/studio/"><img src="assets/readme/studio.webp" alt="The Studio: a list of looks beside a page made of components"></a> |
| **Component page.** A live stage, controls that mark the line they change, and the code. | **Studio.** Try a look on four whole pages, then export it. |

### At a glance

| Measure | Value |
|---|---|
| Components | 326, in 20 groups |
| Signature pieces | 24, made to be shared |
| Need no script at all | 35 |
| Adjustable | 120 controls on 104 components |
| React versions | All 326 |
| Dependencies of a component | None |
| Size of one component | 0.4 to 7.6 KB, half of them under 2.6 KB, before compression |

## How to use

There is nothing to install.

**1. Find a piece.** Open the [library](https://parallex-v3.vercel.app/library/) and search, or press <kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>⌘</kbd> <kbd>K</kbd> on a Mac) on any page.

**2. Adjust it.** Move its controls. The preview changes, and the matching line of code is marked.

**3. Take it** in the form that suits your project:

| You have | Copy | Then |
|---|---|---|
| Nothing yet | **One file** | Save it as `ticket.html` and open it. It runs. |
| A page | **HTML**, **CSS** and **JavaScript** | Put the script at the end of the page. |
| A React project | **React** | Save it as a component. See [React](#react). |
| Another framework | A **prompt** | Give it to your coding tool. See [Coding tools](#coding-tools). |

```html
<article class="px-event-ticket"> … </article>
<script>
  document.querySelectorAll('.px-event-ticket').forEach((ticket) => { … });
</script>
```

Every class starts with `px-` and the name of the component, so its styles stay inside it. The script finds every copy on the page and starts each one by itself.

## Components

<!-- gallery:start, written by scripts/gallery.ts -->
| Group | Pieces | For example |
|---|---|---|
| [3D](docs/gallery.md#3d) | 18 | [Record crate](library/three-d/record-crate.html), [Picture ring](library/three-d/picture-ring.html), [Folding poster](library/three-d/fold-poster.html) |
| [Animated backgrounds](docs/gallery.md#animated-backgrounds) | 16 | [Halftone sculpture](library/animated-backgrounds/halftone.html), [Needle field](library/animated-backgrounds/needle-field.html), [Paper relief](library/animated-backgrounds/paper-relief.html) |
| [Buttons](docs/gallery.md#buttons) | 20 | [Magnetic button](library/buttons/magnetic-button.html), [Async button](library/buttons/async-button.html), [Clap counter](library/buttons/clap-counter.html) |
| [Cards](docs/gallery.md#cards) | 20 | [Event ticket](library/cards/event-ticket.html), [Product card with swatches](library/cards/swatch-product.html), [Article card](library/cards/article-row.html) |
| [Dashboard](docs/gallery.md#dashboard) | 17 | [Sortable table](library/dashboard/data-table.html), [Activity feed](library/dashboard/activity-feed.html), [Arc gauge](library/dashboard/arc-gauge.html) |
| [Footers](docs/gallery.md#footers) | 10 | [Curtain footer](library/footers/curtain-footer.html), [Newsletter footer](library/footers/newsletter-close.html), [Opening hours footer](library/footers/open-now.html) |
| [Forms](docs/gallery.md#forms) | 24 | [Filter combobox](library/forms/filter-combobox.html), [One-time code](library/forms/one-time-code.html), [File drop](library/forms/file-drop.html) |
| [Heroes](docs/gallery.md#heroes) | 14 | [Product anatomy hero](library/heroes/product-anatomy.html), [Editorial hero](library/heroes/editorial-index.html), [Search-first hero](library/heroes/search-first.html) |
| [Interactive cards](docs/gallery.md#interactive-cards) | 18 | [Poster wall](library/interactive-cards/poster-wall.html), [Tilt card](library/interactive-cards/tilt-card.html), [Swipe deck](library/interactive-cards/swipe-deck.html) |
| [Landing sections](docs/gallery.md#landing-sections) | 15 | [Searchable questions](library/landing-sections/faq-search.html), [Closing call](library/landing-sections/closing-call.html), [Feature pairs](library/landing-sections/feature-pairs.html) |
| [Loaders](docs/gallery.md#loaders) | 15 | [Shape shift](library/loaders/shape-shift.html), [Build steps](library/loaders/build-steps.html), [Honest progress bar](library/loaders/honest-progress.html) |
| [Micro interactions](docs/gallery.md#micro-interactions) | 22 | [X-ray lens](library/micro-interactions/x-ray-lens.html), [Slat wipe](library/micro-interactions/slat-wipe.html), [Ink reveal](library/micro-interactions/ink-reveal.html) |
| [Modals](docs/gallery.md#modals) | 13 | [Photo lightbox](library/modals/photo-lightbox.html), [Bottom sheet](library/modals/bottom-sheet.html), [Consent panel](library/modals/consent-panel.html) |
| [Navigation](docs/gallery.md#navigation) | 21 | [Dial menu](library/navigation/dial-menu.html), [File tree](library/navigation/file-tree.html), [Command palette](library/navigation/command-palette.html) |
| [Pricing](docs/gallery.md#pricing) | 10 | [Donation picker](library/pricing/donation-picker.html), [Usage pricing](library/pricing/usage-slider.html), [Feature matrix](library/pricing/feature-matrix.html) |
| [Scroll](docs/gallery.md#scroll) | 13 | [Parallax harbour](library/scroll/parallax-layers.html), [Tunnel type](library/scroll/tunnel-type.html), [Sideways gallery](library/scroll/sideways-gallery.html) |
| [Static backgrounds](docs/gallery.md#static-backgrounds) | 9 | [Contour map](library/static-backgrounds/contour-map.html), [Stacked cubes](library/static-backgrounds/stacked-cubes.html), [Fish scales](library/static-backgrounds/fish-scales.html) |
| [Text](docs/gallery.md#text) | 22 | [Slat type](library/text/slat-type.html), [Split-flap board](library/text/split-flap.html), [Liquid type](library/text/liquid-type.html) |
| [Tooltips](docs/gallery.md#tooltips) | 10 | [Anchored tip](library/tooltips/anchored-tip.html), [Context menu](library/tooltips/context-menu.html), [Guided tour](library/tooltips/guided-tour.html) |
| [Visualizations](docs/gallery.md#visualizations) | 19 | [Brush scatter](library/visualizations/brush-scatter.html), [Budget treemap](library/visualizations/budget-treemap.html), [Flow diagram](library/visualizations/flow-sankey.html) |
<!-- gallery:end -->

The [full gallery](docs/gallery.md) has a picture of every group and says what each piece does.

## Theming

Components take their colours, corners, type and pace from CSS variables. Set them once, on `:root` or on any part of a page.

| Variable | Used for | Key, light | Key, dark |
|---|---|---|---|
| `--bg` | The page | `#00b140` | `#000000` |
| `--surface` | Cards, fields and panels | `#ffffff` | `#101211` |
| `--text` | Text, icons and borders | `#000000` | `#ffffff` |
| `--muted` | Second-level text | `#062b14` | `#aebbb3` |
| `--line` | Dividers inside a surface | `#0a7a35` | `#38423c` |
| `--accent` | The main action | `#000000` | `#00b140` |
| `--on-accent` | Text on the accent | `#ffffff` | `#000000` |
| `--radius` | Corners | `0px` | |
| `--display`, `--body` | Headlines and reading text | Anybody, Schibsted Grotesk | |
| `--t` | Pace. `2` is half speed | `1` | |

There are eight palettes, each with a light and a dark half: Key, Paper, Cobalt, Marigold, Fern, Coral, Plum and Graphite. There are also six type settings, three corner styles and three speeds.

The [Studio](https://parallex-v3.vercel.app/studio/) can also make a palette from any colour. It keeps your colour exactly and works out readable text and quiet surfaces around it. Take the result with you as:

| Export | What you get |
|---|---|
| CSS variables | Both the light and the dark half |
| Tailwind | A theme for Tailwind CSS 4, with classes such as `bg-surface` and `text-ink` |
| Tokens | JSON in the format of the [Design Tokens Community Group](https://www.designtokens.org) |
| DESIGN.md | A file coding agents read before they design, in the [open format](https://github.com/google-labs-code/design.md) from Google Labs, which is still in alpha |

## React

Every component page has a React tab. That code is made from the same source as the preview.

- Options become props: `<EventTicket notch="22px" />`.
- Listeners, timers, animation frames and observers stop when the component unmounts.
- It is plain JSX for React 18 or newer, and needs nothing else.

Three pieces also have versions written by hand in TypeScript that take your own content: [Slat type](library/react/slat-type.tsx), [Paper relief](library/react/paper-relief.tsx) and [Record crate](library/react/record-crate.tsx).

## Coding tools

To have a component rebuilt in your own framework, copy a prompt. Each one follows that tool's own documentation, and its rules, such as which keys must keep working, are read from the component's code.

| Tool | How the prompt is built |
|---|---|
| [Claude Code](https://code.claude.com/docs/en/best-practices) | Points at files with `@`, asks for a look around first, ends with a check it can run itself |
| [Codex](https://developers.openai.com/codex/learn/best-practices) | Goal, context, constraints and done when |
| [Gemini CLI](https://geminicli.com/docs/reference/commands) | Puts the file into the prompt with `@path` |
| [Antigravity](https://antigravity.google/docs/commands/browser) | Hands the visual check to the browser subagent and asks for evidence |
| [Cursor](https://cursor.com/docs/rules) | Comes as a project rule plus a short message for the chat |

## How it works

One component is one file. One function, `page()` in [`src/core.ts`](src/core.ts), turns it into a whole page. The preview, the copied code and the checks all use that page.

```mermaid
flowchart LR
  F["library/group/name.html<br/>header, style, markup, script"] --> C["src/core.ts"]
  L["Look<br/>palette, type, corners, motion"] --> C
  O["Your options"] --> C
  C --> P["Live preview"]
  C --> K["Copied code"]
  C --> R["React version"]
  C --> A["Prompts for five coding tools"]
  C --> T["Checks"]
```

- **Options are code.** An option names a CSS variable or a `data-` attribute that is already in the component. Moving the control rewrites that value, in the preview and the copy alike.
- **Previews are isolated.** Each preview runs in its own frame, only near the screen, and its code is loaded when it is needed.
- **The opening is the library.** It mounts real components in one shared 3D space and moves only the plates they stand on.

## Tech stack

The components use none of this. It is what the site and the checks are made with.

| Part | Tool | Version | Why |
|---|---|---|---|
| Language | [TypeScript](https://www.typescriptlang.org) | 7 | Types for the site, the scripts and the tests |
| Interface | [Preact](https://preactjs.com) | 11 | A small library for the site around the previews |
| Build | [Vite](https://vite.dev) | 8 | Development server and static build |
| Styles | CSS | | Custom properties, grid and 3D transforms, with no framework |
| 3D and shaders | CSS 3D, Canvas 2D, WebGL | | Written by hand, with no 3D or animation library |
| Type | [Fontsource](https://fontsource.org) | 6 | Open fonts, served from the site itself |
| Browser tests | [Playwright](https://playwright.dev) | 1 | Runs the site and every copied component |
| Rule tests | [Node.js](https://nodejs.org) test runner | 24 | Checks the library, the exports and these documents |
| Accessibility | [axe-core](https://github.com/dequelabs/axe-core) | 4 | Checks every component in two looks |
| React check | [React](https://react.dev) | 19 | Mounts and unmounts every generated version |
| Automation | [GitHub Actions](https://github.com/obstinix/parallex/actions) | | Runs everything on each push and pull request |
| Hosting | [Vercel](https://vercel.com) | | Serves the static build |

There is no server, database, account or tracking.

## Research

Parallex also works as a small, repeatable study of one question:

> Can a large component library guarantee that copied code behaves like its preview, stays accessible, and does not repeat itself, using automatic checks alone?

### Background

- **Copying is a real form of reuse.** Krueger's survey treats taking code from existing systems as one way software is reused [[1]](#ref-1). Kapser and Godfrey found that cloning is not always harmful and can be a reasonable design choice [[2]](#ref-2). Juergens and others showed the risk: copies that drift apart without anyone noticing are a source of faults [[3]](#ref-3).
- **One source prevents one kind of drift.** Knuth's literate programming makes the program and its explanation from a single file [[4]](#ref-4). Parallex applies the same idea to a preview and its code. It cannot help after you have copied: that copy is yours to maintain.
- **Seeing a change teaches the code.** Shneiderman described direct manipulation as visible objects with quick, reversible actions [[5]](#ref-5). A control here moves the preview and marks the line it changed.
- **Automatic accessibility checks are only a start.** In a study of six tools, Vigo, Brown and Conway found that at most half of the WCAG 2.0 success criteria were covered [[6]](#ref-6).

### Method

```mermaid
flowchart LR
  A["Copied code of a component"] --> B["Empty folder, network off"]
  B --> C["Default look"]
  B --> D["Dark look, options at their limit, reduced motion"]
  C --> E{"Errors? Requests? Too wide?<br/>Nothing drawn? Access problems?<br/>Two copies clash?"}
  D --> E
  E -->|none| F["Passes"]
```

1. **Isolation.** `npm run check` writes the copied code of each component to an empty folder and opens it with the network off, first at 1280 px and then at 820, 375 and 320 px.
2. **Visibility.** It takes a picture, hides the component and takes another. Two equal pictures mean that nothing was drawn.
3. **Accessibility.** axe runs on both looks. Four rules about whole pages, such as having a main landmark, are off because a component is not a page.
4. **Difference.** Every pair of components is compared by the share of uncommon words they have in common. This is the Jaccard measure, which Broder used to find near copies of documents [[7]](#ref-7).
5. **Contrast.** Five pairs of text and background are measured in every palette with the WCAG formula, and again for palettes made from an even grid of accents.

### Results

In short: for matching code and avoiding repetition, yes, within the limits below. For accessibility, automatic checks can only show that known problems are absent.

All 326 components pass the isolated check. The table is written by [`scripts/measure.ts`](scripts/measure.ts), and a test fails if it is out of date.

<!-- measured:start, written by scripts/measure.ts -->
| Question | Measured | Result |
|---|---|---|
| How large is a component? | Style, markup and script of all 326 | Median 2.5 KB, 90% under 3.9 KB, largest 7.6 KB |
| And compressed? | The same text with gzip | Median 1.1 KB, largest 3.1 KB |
| How many need a script? | Components with and without one | 291 do, 35 are HTML and CSS only |
| Are any two nearly the same? | Shared uncommon words, all 52,975 pairs | The closest pair shares 55%; the limit is 60% |
| Is text readable in the built-in palettes? | Lowest contrast in 8 palettes, light and dark | 5.37 to 1 |
| And in a palette made from any colour? | Lowest contrast over 5,832 accents, evenly spaced | 4.58 to 1 |
<!-- measured:end -->

The last row has a simple reason. Text on the accent is black or white, whichever has more contrast. The worst possible accent is equally far from both, at √21 or about 4.58 to 1, which is still above the 4.5 that WCAG asks for.

Size of the pages, on a first visit at 1440 by 900, three seconds after loading, with text files compressed and the live previews of the first screen included:

| Home | Library | Docs | Studio |
|---|---|---|---|
| 244 KB | 250 KB | 345 KB | 539 KB |

### Standards

What is checked against [WCAG 2.2](https://www.w3.org/TR/WCAG22/) [[8]](#ref-8). This is a list of checks, not a claim of conformance.

| Criterion | Level | What Parallex does |
|---|---|---|
| 1.4.3 Contrast | AA | Tested at 4.5 to 1 or more in every palette and with axe in every component |
| 1.4.10 Reflow | AA | No sideways scrolling at 320 px, tested in every component |
| 2.1.1 Keyboard | A | Real HTML controls. Dials, crates, lenses and walls that you drag also work with the arrow keys |
| 2.3.3 Animation from interactions | AAA | A test requires components that animate to ask about `prefers-reduced-motion`, except ten where the change is the content, such as clocks |
| 2.5.7 Dragging movements | AA | Not tested yet. See the open questions |

### What this does not show

- The browser tests run in Chromium only. Firefox and Safari may differ.
- Passing axe does not make a component accessible. No study with disabled users has been done.
- "Not a near copy" is measured on words in the code. Two pieces could still look alike.
- The author chose the thresholds, such as 60%, and wrote both the components and the checks.
- Page sizes were measured once, on one machine.

### Open questions

- Can every piece that is dragged also be used with single clicks or taps?
- How much do Firefox and Safari differ from Chromium over the whole library?
- Do people understand code faster when a control marks the line it changes?
- How long does copied code stay close to its source in real projects?

If you look into one of these, please [open an issue](https://github.com/obstinix/parallex/issues) with what you find.

### Repeat it

```bash
node scripts/measure.ts    # the table of results
npm run check              # every component by itself
npm test                   # the rules, the site and the React versions
```

To cite Parallex, use **Cite this repository** on GitHub or [`CITATION.cff`](CITATION.cff).

## Run it yourself

You need [Node.js](https://nodejs.org) 24, which the automatic checks also use.

```bash
git clone https://github.com/obstinix/parallex.git
cd parallex
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site and reloads as you edit |
| `npm run build` | Checks the types, builds the site into `dist/`, and writes a page for every component |
| `npm run preview` | Serves the finished build |
| `npm test` | Tests the library's rules, the site, the React versions and the complex components |
| `npm run check` | Runs the copied code of every component by itself. Add `-- ticket` for names containing "ticket" |

The commands that open a browser need Playwright's Chromium once: `npx playwright install chromium`. To use an installed Chrome instead, set `PW_CHANNEL=chrome`.

<details>
<summary><b>More commands</b></summary>

| Command | What it does |
|---|---|
| `SHARD=1/4 npm run check` | Runs one of four parts, as the automatic checks do on four machines |
| `node scripts/measure.ts write` | Measures the library and writes the results on this page |
| `node scripts/gallery.ts pictures` | Draws the pictures and writes the gallery |
| `node scripts/sheet.ts out.png globe tilt-card` | Draws a contact sheet of the components you name |
| `node scripts/forward.ts folder` | Writes the pages that lead from the old address to the new one |
| `node scripts/icons.ts` | Draws the PNG icons from the logo |

</details>

## Project structure

```text
parallex/
├── library/               the components: one folder per group, one HTML file each
│   └── react/             three React versions written by hand
├── src/                   the site
├── scripts/               checks, rules, measurements, gallery, icons, static pages
├── e2e/                   browser tests
├── docs/                  the full gallery
├── assets/                the logo and the pictures in these documents
├── .github/workflows/     the automatic checks
├── CONTRIBUTING.md        how to report, fix and add things
└── CITATION.cff           how to cite Parallex
```

<details>
<summary><b>Every file in <code>src/</code></b></summary>

```text
src/
├── core.ts            the heart: palettes, pages, copied code, React, prompts, exports
├── stages.ts          how each component is framed on the wall
├── moved.ts           old names and where they lead
├── main.tsx           addresses, header, footer
├── home.tsx           the opening page
├── floors.tsx         the home page under the opening
├── scene.ts           the plates of the opening, and the hands that move them
├── page.ts            the page that is pulled apart, and its copyable file
├── mount.ts           runs a component inside the page itself
├── library.tsx        the wall, search and filters
├── detail.tsx         the page of one component
├── preview.tsx        previews in frames, and how they play
├── studio.tsx         the Studio
├── showcase.ts        the four pages inside the Studio
├── docs.tsx           the docs
├── mark.ts            the wordmark and symbol, drawn in code
├── site.ts            page turns, saved pieces, saved look
├── sound.ts           the clicks
├── ui.tsx             links, tabs, tiles and the finder
└── style.css          the site's own styles
```

</details>

## Contributing

Fixes, new components and problem reports are welcome. In short:

1. Fork the repository and make a branch from `main`.
2. Add or change one file in [`library/`](library). The preview, the copied code and the React version follow from it.
3. Run `npm run check -- <name>` and `npm test`.
4. Open a pull request that says what changed and why.

[CONTRIBUTING.md](CONTRIBUTING.md) has the setup, the file format, the rules the tests hold you to, and a checklist. For a problem or an idea, [open an issue](https://github.com/obstinix/parallex/issues).

## Hosting

The build is a folder of static files that any host can serve.

- **Vercel:** [`vercel.json`](vercel.json) holds the settings. For your own copy, import the repository and deploy.
- **A folder on another host:** build with `BASE_PATH=/your-folder/`.
- **GitHub Pages:** here it only forwards the old addresses to the new site.

Set `SITE_URL` to your address when you build, so that the sitemap is right. On Vercel it is found automatically.

## Limits

- Made for current versions of Chrome, Edge, Firefox and Safari, but tested automatically in Chromium only.
- Copied code names its typefaces but does not contain them. Without them, the visitor's system typeface is used and widths change a little.
- Forms show their states but send nothing. Connect them to your own server.
- A few scroll effects use scroll-driven animations and are left out where a browser does not have them.
- Names, numbers, prices and places in the examples are made up.
- Your look, saved pieces and sound setting stay in your browser.

## Licences

The components and the site are under the [MIT licence](LICENSE). Use them in anything, with or without credit. All pictures inside the components are drawn in code for this library.

| Used by | Name | Licence |
|---|---|---|
| Site and previews | Anybody, Schibsted Grotesk, Martian Mono, Archivo, Bricolage Grotesque, Figtree, Fraunces, Recursive | SIL Open Font License 1.1 |
| Site | Preact | MIT |
| Development | Vite, React | MIT |
| Development | TypeScript, Playwright, `@google/design.md` | Apache 2.0 |
| Development | axe-core | MPL 2.0 |

## References

1. <a id="ref-1"></a>C. W. Krueger. Software reuse. *ACM Computing Surveys*, 24(2), 131–183, 1992. [doi:10.1145/130844.130856](https://doi.org/10.1145/130844.130856)
2. <a id="ref-2"></a>C. J. Kapser and M. W. Godfrey. "Cloning considered harmful" considered harmful: patterns of cloning in software. *Empirical Software Engineering*, 13(6), 645–692, 2008. [doi:10.1007/s10664-008-9076-6](https://doi.org/10.1007/s10664-008-9076-6)
3. <a id="ref-3"></a>E. Juergens, F. Deissenboeck, B. Hummel and S. Wagner. Do code clones matter? *31st International Conference on Software Engineering*, 485–495, 2009. [doi:10.1109/ICSE.2009.5070547](https://doi.org/10.1109/ICSE.2009.5070547)
4. <a id="ref-4"></a>D. E. Knuth. Literate programming. *The Computer Journal*, 27(2), 97–111, 1984. [doi:10.1093/comjnl/27.2.97](https://doi.org/10.1093/comjnl/27.2.97)
5. <a id="ref-5"></a>B. Shneiderman. Direct manipulation: a step beyond programming languages. *Computer*, 16(8), 57–69, 1983. [doi:10.1109/MC.1983.1654471](https://doi.org/10.1109/MC.1983.1654471)
6. <a id="ref-6"></a>M. Vigo, J. Brown and V. Conway. Benchmarking web accessibility evaluation tools: measuring the harm of sole reliance on automated tests. *10th International Cross-Disciplinary Conference on Web Accessibility*, 1–10, 2013. [doi:10.1145/2461121.2461124](https://doi.org/10.1145/2461121.2461124)
7. <a id="ref-7"></a>A. Z. Broder. On the resemblance and containment of documents. *Compression and Complexity of Sequences 1997*, 21–29. [doi:10.1109/SEQUEN.1997.666900](https://doi.org/10.1109/SEQUEN.1997.666900)
8. <a id="ref-8"></a>World Wide Web Consortium. *Web Content Accessibility Guidelines (WCAG) 2.2*. W3C Recommendation. [w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)

Made by [obstinix](https://github.com/obstinix).
