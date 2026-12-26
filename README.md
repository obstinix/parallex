<p align="center"><img src="assets/readme/banner.webp" width="100%" alt="Parallex: a finished page pulled apart into its layers, in front of the wordmark"></p>

<p align="center"><b>126 interface components and visual effects you can see, change, copy and rebuild.</b><br>Plain HTML, CSS and JavaScript. One file each. No dependencies.</p>

<p align="center"><a href="#gallery">Gallery</a> | <a href="#quick-start">Quick start</a> | <a href="#the-look">Theming</a> | <a href="#add-a-component">Add a component</a> | <a href="#limits">Limits</a> | <a href="LICENSE">MIT licence</a></p>

Every interface is a stack: a background, cards, type, buttons and motion. Parallex takes one apart in front of you, shows the real code of each layer, and puts it back together as another page you can copy.

<img src="assets/readme/opening.webp" width="100%" alt="The opening: a page comes apart, the camera flies through its five layers, and they land as a new page">

The picture above is a recording of the site, not a mock-up. The record, the ticket, the headline, the button and the landscape are components from [`library/`](library), running live.

## Contents

- [What it is](#what-it-is)
- [Quick start](#quick-start)
- [Features](#features)
- [Gallery](#gallery)
- [How it works](#how-it-works)
- [The look](#the-look)
- [Studio and DESIGN.md](#studio-and-designmd)
- [React](#react)
- [Coding tools](#coding-tools)
- [Add a component](#add-a-component)
- [Run it yourself](#run-it-yourself)
- [Project structure](#project-structure)
- [Checks](#checks)
- [Accessibility and motion](#accessibility-and-motion)
- [Size and speed](#size-and-speed)
- [Hosting](#hosting)
- [Limits](#limits)
- [Licences](#licences)

## What it is

A library for people who build interfaces and want to start from something with character. You find a piece, move its controls until it is right, and take the code. What you copy is what you saw, because one function makes both.

| | |
|---|---|
| Components | 126, in 20 groups |
| Signature pieces | 24, made to be shared |
| Need no script at all | 11 |
| Adjustable | 70 controls on 54 components |
| React versions | All 126 |
| Dependencies of a component | None |
| Size of one component | 0.8 to 7.6 KB, half of them under 2.9 KB, before compression |

## Quick start

You do not have to install anything to use a component.

1. Open a file in [`library/`](library) or run the site and find a piece in the library.
2. Choose **One file** and copy it. Save it as `ticket.html` and open it. It runs.
3. For a page you already have, copy **HTML**, **CSS** and **JavaScript** separately. Put the script at the end of the page.

```html
<article class="px-event-ticket"> … </article>
<script>
  document.querySelectorAll('.px-event-ticket').forEach((ticket) => { … });
</script>
```

Every class starts with `px-` and the name of the component, so the styles stay inside it. The script finds every copy on the page and starts each one by itself.

## Features

### The site

| Part | What it does |
|---|---|
| Opening | Pulls a real page into five layers. You can tilt it, drag its layers, and scroll through them. Each chapter has the component's own code and a control that changes it. |
| Library | A wall of live posters. Pieces play while they are in view and follow your pointer. Search, filter by group or effect, and save pieces in your browser. |
| Find | <kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>⌘</kbd> <kbd>K</kbd> opens a search from any page. |
| Component page | A large live stage. Moving a control marks the line of code it changes. Arrow keys turn to the next piece. |
| Studio | Changes colour, type, corners and pace of a page made of 12 components, and exports the result. |
| Docs | One page on using, theming and adding components. |
| Sound | Small clicks made in the browser. Off until you turn them on in the footer. |

<img src="assets/readme/component.webp" width="100%" alt="A component page: the controls change the piece and mark the matching line, then the pages turn">

### On a phone

The opening has its own upright page for phones and upright tablets. It is not the desktop one made smaller.

![Five screens at phone width: the opening, a chapter, the library, a component and the Studio](assets/readme/phone.webp)

## Gallery

These pictures and lists are made from the library by [`scripts/gallery.ts`](scripts/gallery.ts), with each piece framed as it is on the wall.

<!-- gallery:start, written by scripts/gallery.ts -->
### The signature collection

![The 24 signature pieces on one contact sheet](assets/readme/signature.webp)

| Piece | What it does |
|---|---|
| [Record crate](library/three-d/record-crate.html) | Lets people flick through a box of sleeves with a thumb, a mouse or the arrow keys |
| [Halftone sculpture](library/animated-backgrounds/halftone.html) | Prints a turning sculpture in dots, the way an old newspaper would |
| [Slat type](library/text/slat-type.html) | Cuts a headline into strips that travel at their own speeds and line up again when you stop |
| [Poster wall](library/interactive-cards/poster-wall.html) | Spreads pictures on an endless wall you can throw in any direction |
| [Tilt card](library/interactive-cards/tilt-card.html) | Gives a flat card depth as the pointer moves across it |
| [Split-flap board](library/text/split-flap.html) | Changes a list line by line on a clattering departure board |
| [Needle field](library/animated-backgrounds/needle-field.html) | Fills a surface with needles that turn to face the pointer like a crowd |
| [Dial menu](library/navigation/dial-menu.html) | Chooses a page by turning a large dial |
| [Parallax harbour](library/scroll/parallax-layers.html) | Gives a page depth by moving layers at different speeds |
| [X-ray lens](library/micro-interactions/x-ray-lens.html) | Shows what is inside an object wherever you point |
| [Slat wipe](library/micro-interactions/slat-wipe.html) | Changes one scene into the next through slats that arrive at different times |
| [Picture ring](library/three-d/picture-ring.html) | Arranges pictures in a circle that people can spin |
| [Paper relief](library/animated-backgrounds/paper-relief.html) | Cuts a landscape into stacked sheets of card, lit by the pointer |
| [Tunnel type](library/scroll/tunnel-type.html) | Lets a sentence fly past the reader word by word as they scroll |
| [Liquid type](library/text/liquid-type.html) | Lets the pointer drag a headline around like wet paint |
| [Swipe deck](library/interactive-cards/swipe-deck.html) | Sorts a pile of suggestions into yes and no |
| [Blinds gallery](library/interactive-cards/blinds-gallery.html) | Shows several pictures as narrow strips and opens the one you look at |
| [Ink reveal](library/micro-interactions/ink-reveal.html) | Lets the next picture soak through the last one from the point you press |
| [Folding poster](library/three-d/fold-poster.html) | Unfolds a poster from a small square, panel by panel |
| [Sideways gallery](library/scroll/sideways-gallery.html) | Turns downward scrolling into a walk along a wall |
| [Turning page](library/three-d/turning-page.html) | Shows a small booklet whose pages turn |
| [Weight wave](library/text/weight-wave.html) | Makes a headline respond to the pointer without moving the layout |
| [Terrain flight](library/three-d/terrain-flight.html) | Flies low over an endless landscape |
| [Solid viewer](library/three-d/solid-viewer.html) | Shows the five regular solids and how they are built |

### Every group

<details>
<summary><b>3D</b>, 8</summary>

![3D](assets/readme/three-d.webp)

[Record crate](library/three-d/record-crate.html) | [Picture ring](library/three-d/picture-ring.html) | [Folding poster](library/three-d/fold-poster.html) | [Turning page](library/three-d/turning-page.html) | [Terrain flight](library/three-d/terrain-flight.html) | [Solid viewer](library/three-d/solid-viewer.html) | [Dotted globe](library/three-d/globe.html) | [Exploded layers](library/three-d/exploded-layers.html)

</details>
<details>
<summary><b>Animated backgrounds</b>, 7</summary>

![Animated backgrounds](assets/readme/animated-backgrounds.webp)

[Halftone sculpture](library/animated-backgrounds/halftone.html) | [Needle field](library/animated-backgrounds/needle-field.html) | [Paper relief](library/animated-backgrounds/paper-relief.html) | [Rolling lines](library/animated-backgrounds/rolling-lines.html) | [Flow field](library/animated-backgrounds/flow-field.html) | [Game of Life](library/animated-backgrounds/game-of-life.html) | [Warp tunnel](library/animated-backgrounds/warp-tunnel.html)

</details>
<details>
<summary><b>Buttons</b>, 7</summary>

![Buttons](assets/readme/buttons.webp)

[Magnetic button](library/buttons/magnetic-button.html) | [Async button](library/buttons/async-button.html) | [Clap counter](library/buttons/clap-counter.html) | [Copy button](library/buttons/copy-button.html) | [Hold to confirm](library/buttons/hold-to-confirm.html) | [Segmented choice](library/buttons/segmented-choice.html) | [Split button](library/buttons/split-button.html)

</details>
<details>
<summary><b>Cards</b>, 5</summary>

![Cards](assets/readme/cards.webp)

[Event ticket](library/cards/event-ticket.html) | [Product card with swatches](library/cards/swatch-product.html) | [Article card](library/cards/article-row.html) | [Itemised receipt](library/cards/itemised-receipt.html) | [Person card](library/cards/person-card.html)

</details>
<details>
<summary><b>Dashboard</b>, 8</summary>

![Dashboard](assets/readme/dashboard.webp)

[Sortable table](library/dashboard/data-table.html) | [Activity feed](library/dashboard/activity-feed.html) | [Arc gauge](library/dashboard/arc-gauge.html) | [Metric with context](library/dashboard/metric-with-context.html) | [Line chart](library/dashboard/line-chart.html) | [Ranked bars](library/dashboard/ranked-bars.html) | [Task board](library/dashboard/task-board.html) | [Year heatmap](library/dashboard/year-heatmap.html)

</details>
<details>
<summary><b>Footers</b>, 4</summary>

![Footers](assets/readme/footers.webp)

[Curtain footer](library/footers/curtain-footer.html) | [Newsletter footer](library/footers/newsletter-close.html) | [Opening hours footer](library/footers/open-now.html) | [Site index footer](library/footers/site-index.html)

</details>
<details>
<summary><b>Forms</b>, 9</summary>

![Forms](assets/readme/forms.webp)

[Filter combobox](library/forms/filter-combobox.html) | [One-time code](library/forms/one-time-code.html) | [File drop](library/forms/file-drop.html) | [Password coach](library/forms/password-coach.html) | [Price range](library/forms/price-range.html) | [Sign-in form](library/forms/sign-in.html) | [Stay dates](library/forms/stay-dates.html) | [Step form](library/forms/step-form.html) | [Tag field](library/forms/tag-field.html)

</details>
<details>
<summary><b>Heroes</b>, 5</summary>

![Heroes](assets/readme/heroes.webp)

[Product anatomy hero](library/heroes/product-anatomy.html) | [Editorial hero](library/heroes/editorial-index.html) | [Search-first hero](library/heroes/search-first.html) | [Launch countdown hero](library/heroes/launch-countdown.html) | [Terminal hero](library/heroes/terminal-hero.html)

</details>
<details>
<summary><b>Interactive cards</b>, 7</summary>

![Interactive cards](assets/readme/interactive-cards.webp)

[Poster wall](library/interactive-cards/poster-wall.html) | [Tilt card](library/interactive-cards/tilt-card.html) | [Swipe deck](library/interactive-cards/swipe-deck.html) | [Blinds gallery](library/interactive-cards/blinds-gallery.html) | [Before and after](library/interactive-cards/before-after.html) | [Growing card](library/interactive-cards/growing-card.html) | [Flip card](library/interactive-cards/flip-card.html)

</details>
<details>
<summary><b>Landing sections</b>, 4</summary>

![Landing sections](assets/readme/landing-sections.webp)

[Searchable questions](library/landing-sections/faq-search.html) | [Closing call](library/landing-sections/closing-call.html) | [Feature pairs](library/landing-sections/feature-pairs.html) | [Story in years](library/landing-sections/story-years.html)

</details>
<details>
<summary><b>Loaders</b>, 6</summary>

![Loaders](assets/readme/loaders.webp)

[Shape shift](library/loaders/shape-shift.html) | [Build steps](library/loaders/build-steps.html) | [Honest progress bar](library/loaders/honest-progress.html) | [Orbit loader](library/loaders/orbit-loader.html) | [Skeleton list](library/loaders/skeleton-list.html) | [Typing indicator](library/loaders/typing-indicator.html)

</details>
<details>
<summary><b>Micro interactions</b>, 9</summary>

![Micro interactions](assets/readme/micro-interactions.webp)

[X-ray lens](library/micro-interactions/x-ray-lens.html) | [Slat wipe](library/micro-interactions/slat-wipe.html) | [Ink reveal](library/micro-interactions/ink-reveal.html) | [Number stepper](library/micro-interactions/number-stepper.html) | [Day and night switch](library/micro-interactions/day-night-switch.html) | [Drawn check](library/micro-interactions/drawn-check.html) | [Half-star rating](library/micro-interactions/half-star-rating.html) | [Reorder list](library/micro-interactions/reorder-list.html) | [Undo toast](library/micro-interactions/undo-toast.html)

</details>
<details>
<summary><b>Modals</b>, 5</summary>

![Modals](assets/readme/modals.webp)

[Photo lightbox](library/modals/photo-lightbox.html) | [Bottom sheet](library/modals/bottom-sheet.html) | [Consent panel](library/modals/consent-panel.html) | [Delete dialog](library/modals/delete-dialog.html) | [Side drawer](library/modals/side-drawer.html)

</details>
<details>
<summary><b>Navigation</b>, 10</summary>

![Navigation](assets/readme/navigation.webp)

[Dial menu](library/navigation/dial-menu.html) | [File tree](library/navigation/file-tree.html) | [Command palette](library/navigation/command-palette.html) | [Folding breadcrumb](library/navigation/folding-breadcrumb.html) | [Mega menu](library/navigation/mega-menu.html) | [Pagination](library/navigation/pagination.html) | [Responsive bar](library/navigation/responsive-bar.html) | [Section spy](library/navigation/section-spy.html) | [Sliding tabs](library/navigation/sliding-tabs.html) | [Thumb dock](library/navigation/thumb-dock.html)

</details>
<details>
<summary><b>Pricing</b>, 4</summary>

![Pricing](assets/readme/pricing.webp)

[Donation picker](library/pricing/donation-picker.html) | [Usage pricing](library/pricing/usage-slider.html) | [Feature matrix](library/pricing/feature-matrix.html) | [Plan columns](library/pricing/plan-columns.html)

</details>
<details>
<summary><b>Scroll</b>, 7</summary>

![Scroll](assets/readme/scroll.webp)

[Parallax harbour](library/scroll/parallax-layers.html) | [Tunnel type](library/scroll/tunnel-type.html) | [Sideways gallery](library/scroll/sideways-gallery.html) | [Drawn path](library/scroll/drawn-path.html) | [Pinned steps](library/scroll/pinned-steps.html) | [Reading ink](library/scroll/reading-ink.html) | [Stacking notes](library/scroll/stacking-notes.html)

</details>
<details>
<summary><b>Static backgrounds</b>, 2</summary>

![Static backgrounds](assets/readme/static-backgrounds.webp)

[Contour map](library/static-backgrounds/contour-map.html) | [Stacked cubes](library/static-backgrounds/stacked-cubes.html)

</details>
<details>
<summary><b>Text</b>, 9</summary>

![Text](assets/readme/text.webp)

[Slat type](library/text/slat-type.html) | [Split-flap board](library/text/split-flap.html) | [Liquid type](library/text/liquid-type.html) | [Weight wave](library/text/weight-wave.html) | [Line reveal](library/text/line-reveal.html) | [Endless band](library/text/endless-band.html) | [Marker highlight](library/text/marker-highlight.html) | [Rolling counter](library/text/rolling-counter.html) | [Word rotor](library/text/word-rotor.html)

</details>
<details>
<summary><b>Tooltips</b>, 4</summary>

![Tooltips](assets/readme/tooltips.webp)

[Anchored tip](library/tooltips/anchored-tip.html) | [Context menu](library/tooltips/context-menu.html) | [Guided tour](library/tooltips/guided-tour.html) | [Term note](library/tooltips/term-note.html)

</details>
<details>
<summary><b>Visualizations</b>, 6</summary>

![Visualizations](assets/readme/visualizations.webp)

[Brush scatter](library/visualizations/brush-scatter.html) | [Budget treemap](library/visualizations/budget-treemap.html) | [Flow diagram](library/visualizations/flow-sankey.html) | [Force network](library/visualizations/force-network.html) | [Fourier drawing](library/visualizations/fourier-drawing.html) | [Sorting, step by step](library/visualizations/sorting.html)

</details>
<!-- gallery:end -->

## How it works

One component is one file. One function, `page()` in [`src/core.ts`](src/core.ts), turns it into a whole page. The preview, the copied code and the checks all use that page.

```mermaid
flowchart LR
  F["library/group/name.html<br/>header, style, markup, script"] --> C["src/core.ts"]
  L["Look<br/>palette, type, corners, motion"] --> C
  O["Your options"] --> C
  C --> P["Live preview"]
  C --> K["Copied code<br/>one file, or HTML, CSS, JavaScript"]
  C --> R["React version"]
  C --> A["Prompts for five coding tools"]
  C --> T["Checks"]
```

An option is not a setting kept somewhere else. It names a CSS variable or a `data-` attribute that is already in the code, and moving the control rewrites that value.

```mermaid
sequenceDiagram
  participant You
  participant Control
  participant Core as src/core.ts
  participant Preview
  participant Code
  You->>Control: Notch, 14 to 22
  Control->>Core: withValues(ticket, --notch = 22px)
  Core->>Preview: page() with the new value
  Core->>Code: the same page() as text
  Code-->>You: the line --notch:22px is marked
```

The opening uses the same files. It mounts the components inside one shared 3D space and only moves the layers they sit on.

```mermaid
flowchart TB
  M["Motion: Endless band"] --> B["Buttons: Magnetic button, Number stepper"]
  B --> T["Type: Weight wave"]
  T --> C["Cards: Tilt card, Event ticket"]
  C --> G["Background: Paper relief"]
  G --> N["Copy this page: one file with all seven"]
```

## The look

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

There are eight palettes, each with a light and a dark half: Key, Paper, Cobalt, Marigold, Fern, Coral, Plum and Graphite. A test keeps the contrast of text at 4.5 to 1 or more in all of them. There are six type settings, three corner styles and three speeds.

## Studio and DESIGN.md

<img src="assets/readme/studio.webp" width="100%" alt="The Studio: one page changes colour, type and corners while the choices are made">

The Studio makes a palette from any colour you give it. It keeps your colour exactly and works out readable text and quiet surfaces around it. Then you can take the look with you:

- **CSS variables**, with both the light and the dark half.
- **DESIGN.md**, a file coding agents read before they design. It follows the [open format](https://github.com/google-labs-code/design.md) published by Google Labs, which is still in alpha. A test runs its linter over the export of every palette and accepts no errors and no warnings.

## React

Every component page has a React tab. That code is made from the same source as the preview, so it cannot fall behind.

- Options become props: `<EventTicket notch="22px" />`.
- Listeners, timers, animation frames and observers are remembered and stopped when the component unmounts.
- It is plain JSX for React 18 or newer, and needs nothing else.

Three pieces also have versions written by hand in TypeScript that take your own content: [Slat type](library/react/slat-type.tsx), [Paper relief](library/react/paper-relief.tsx) and [Record crate](library/react/record-crate.tsx).

## Coding tools

If you want a component rebuilt in your own framework, copy a prompt instead. Each one is written the way that tool's documentation recommends.

| Tool | How the prompt is built |
|---|---|
| [Claude Code](https://code.claude.com/docs/en/best-practices) | Points at files with `@`, asks for a look around first, ends with a check it can run itself |
| [Codex](https://developers.openai.com/codex/learn/best-practices) | Goal, context, constraints and done when |
| [Gemini CLI](https://geminicli.com/docs/reference/commands) | Puts the file into the prompt with `@path` |
| [Antigravity](https://antigravity.google/docs/commands/browser) | Hands the visual check to the browser subagent and asks for evidence |
| [Cursor](https://cursor.com/docs/rules) | Comes as a project rule plus a short message for the chat |

The rules inside a prompt, such as which keys must keep working, are read from the component's code.

## Add a component

1. Create `library/<group>/<name>.html`. The file name becomes the class, `px-<name>`.
2. Write the header, then style, markup and script.
3. Give it a poster in [`src/stages.ts`](src/stages.ts): its size on the wall, zoom, palette, and how it plays by itself.
4. Run the checks.

```html
<!--parallex
{
  "name": "Orbit loader",
  "purpose": "Fills a short wait with one calm movement",
  "how": "Three dots share one circle and one duration, but not one easing.",
  "tags": ["css", "svg", "spinner"],
  "layout": "center",
  "options": [{ "key": "--size", "label": "Size", "min": 40, "max": 200, "step": 10, "unit": "px" }]
}
-->
<style>
.px-orbit-loader{--size:110px;width:var(--size);color:var(--accent)}
</style>
<div class="px-orbit-loader" role="status"> … </div>
```

| Field | Meaning |
|---|---|
| `name`, `purpose`, `how` | Shown on the page and used in the prompts. Each must be unique. |
| `tags` | At least two. Used by search and related pieces. |
| `layout` | `center`, `fill` or `scroll`: the room the component needs. |
| `options` | Each `key` must be a CSS variable or `data-` attribute that is already in the code. |
| `signature`, `notes` | Optional. Membership of the signature collection, and access notes. |

The rules the tests hold you to:

- Style only inside `.px-<name>`. Load nothing from anywhere.
- Work twice on one page, from 320 px wide, in light and in dark.
- Ask about reduced motion if something travels across the screen.
- Use no native dropdown, and never build a CSS variable's name while running.
- Do not be more than 75% alike to another component.

If you replace a component, add its old name to [`src/moved.ts`](src/moved.ts) so that its links lead to the new one. After adding one, run `node scripts/gallery.ts pictures` to bring this page up to date.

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
| `npm run check` | Runs the copied code of every component by itself. Add `-- ticket` to check only names containing "ticket" |
| `npm test` | Tests the library's rules, the site, the React versions and the complex components |
| `node scripts/sheet.ts out.png globe tilt-card` | Draws a contact sheet of the components you name |
| `node scripts/gallery.ts pictures` | Draws the pictures and writes the lists on this page |
| `node scripts/icons.ts` | Draws the PNG icons from the logo |

The commands that open a browser need Playwright's Chromium once: `npx playwright install chromium`. To use an installed Chrome instead, set `PW_CHANNEL=chrome`.

## Project structure

```text
parallex/
├── library/               the components: one folder per group, one HTML file per component
│   └── react/             three React versions written by hand
├── src/
│   ├── core.ts            the heart: palettes, pages, copied code, React, prompts, exports
│   ├── stages.ts          how each component is framed on the wall
│   ├── moved.ts           old names and where they lead
│   ├── main.tsx           addresses, header, footer
│   ├── home.tsx           the opening page
│   ├── scene.ts           the camera and layers of the opening
│   ├── page.ts            the page that is pulled apart, and its copyable file
│   ├── mount.ts           runs a component inside the page itself
│   ├── library.tsx        the wall, search and filters
│   ├── detail.tsx         the page of one component
│   ├── preview.tsx        previews in frames, and how they play
│   ├── studio.tsx         the Studio
│   ├── showcase.ts        the page inside the Studio
│   ├── docs.tsx           the docs
│   ├── mark.ts            the wordmark and symbol, drawn in code
│   ├── site.ts            page turns, saved pieces, saved look
│   ├── sound.ts           the clicks
│   ├── ui.tsx             links, tabs, tiles and the finder
│   └── style.css          the site's own styles
├── scripts/               checks, rules, contact sheets, icons, static pages
├── e2e/                   browser tests: the site, the React versions, complex components
├── assets/                the logo and the pictures on this page
└── .github/workflows/     the automatic checks and publishing
```

The site is built with [Preact](https://preactjs.com), [TypeScript](https://www.typescriptlang.org) and [Vite](https://vite.dev). There is no 3D or animation library: the opening is CSS 3D moved by a small spring, and the shaders are written directly in WebGL.

## Checks

```mermaid
flowchart LR
  A["Copied code of a component"] --> B["Empty folder, network off"]
  B --> C["Default look"]
  B --> D["Dark look, options at their limit, reduced motion"]
  C --> E{"Errors? Requests? Too wide?<br/>Nothing drawn? Access problems?<br/>Two copies clash?"}
  D --> E
  E -->|none| F["Passes"]
```

`npm run check` opens every component this way at 1280 px, then narrows the window to 820, 375 and 320 px. Accessibility is tested with [axe](https://github.com/dequelabs/axe-core).

`npm test` adds:

- the rules of the library, such as contrast, unique names and code that is not a near copy of another component;
- every React version: it mounts in strict mode, runs, unmounts, and must stop drawing;
- the site: search, filters, saving, the finder, old links, the Studio, the exports, the docs, and the opening at desktop and phone width;
- the page the opening gives away, opened by itself.

GitHub runs both on every pull request and every push to `main`.

## Accessibility and motion

- Controls are real buttons, links, inputs and dialogs wherever HTML has them.
- Dials, crates, lenses and walls that you can drag also work with the arrow keys.
- With `prefers-reduced-motion`, whatever travels or spins holds still or changes at once. Clocks and progress keep running, because there the change is the content.
- Canvas and shader pieces stop drawing while they are off screen. The shaders have a plain fallback without WebGL.

An automatic check finds many problems, not all of them. Test your finished page with a keyboard and a screen reader.

## Size and speed

Measured on the finished build, first visit, with text files compressed:

| Page | Downloaded |
|---|---|
| Home | 200 KB |
| Library | 207 KB |
| Studio | 214 KB |
| Docs | 200 KB |

Previews on the wall exist only near the screen. The code of a component is loaded when its preview is.

## Hosting

The build is a folder of static files. There is no server, database or account.

- **GitHub Pages:** the [workflow](.github/workflows/ci.yml) publishes `main` after both sets of checks pass.
- **Vercel:** [`vercel.json`](vercel.json) holds the settings. Import the repository and deploy.
- **A folder on another host:** build with `BASE_PATH=/your-folder/`.

Set `SITE_URL` to your address when you build, so that the sitemap is right. On Vercel it is found automatically.

## Limits

- Made for current versions of Chrome, Edge, Firefox and Safari. The automatic tests run in Chromium only.
- Copied code names its typefaces but does not contain them. Without them, the visitor's system typeface is used and widths change a little.
- Forms show their states but send nothing. Connect them to your own server.
- A few scroll effects use scroll-driven animations and are simply left out where a browser does not have them.
- Names, numbers, prices and places in the examples are made up.
- Your look, saved pieces and sound setting stay in your browser. There is no account and no tracking.

## Licences

The components and the site are under the [MIT licence](LICENSE). Use them in anything, with or without credit. All pictures inside the components are drawn in code for this library.

| Used by | Name | Licence |
|---|---|---|
| Site and previews | Anybody, Schibsted Grotesk, Martian Mono, Archivo, Bricolage Grotesque, Figtree, Fraunces, Recursive | SIL Open Font License 1.1 |
| Site | Preact | MIT |
| Development | Vite, React | MIT |
| Development | TypeScript, Playwright, `@google/design.md` | Apache 2.0 |
| Development | axe-core | MPL 2.0 |

Made by [obstinix](https://github.com/obstinix).
