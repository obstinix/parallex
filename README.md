# Parallex

<img src="assets/logo/parallex-light.svg" alt="" width="56">

A library of 119 interface parts in plain HTML, CSS and JavaScript. Browse them live, restyle them, set their options, and copy code that runs by itself.

[Open the library](https://obstinix.github.io/parallex/) | [Demo video](https://github.com/obstinix/parallex/releases/download/v2.0.0/parallex-demo.mp4)

![The catalogue in the dark Fern palette](assets/screenshots/catalogue.png)

## What it offers

- **119 components in 20 groups:** heroes, navigation, buttons, cards, pricing, footers, backgrounds, loaders, text, scroll and 3D effects, dashboard parts, dialogs, forms, tooltips, visualizations and page sections. Each solves its own problem with its own code.
- **One look for everything:** six palettes in light and dark, five type pairings, three corner styles and three motion speeds restyle every preview at once.
- **Options per component:** sliders change the preview and the code together.
- **Copyable code:** one file that opens and runs, or HTML, CSS and JavaScript separately. No dependencies and no build step.
- **Prompts for coding tools:** separate prompts for Claude Code, Codex, Gemini CLI, Antigravity and Cursor. They are generated from the component's own data and follow each tool's documentation.

![A component page with options, code and prompts](assets/screenshots/component.png)

## How it works

```mermaid
flowchart LR
  L[library/*/*.html] --> C[src/core.ts]
  C --> P[Live preview in a frame]
  C --> K[Copied code]
  C --> A[Prompts]
  C --> T[Checks]
```

Previews, copied code and checks all come from the same function, so what you see is what you copy.

A component is one file: a JSON header, then `<style>`, markup and `<script>`.

```html
<!--parallex
{ "name": "Orbit loader", "purpose": "Fills a short wait with one calm movement", "how": "...",
  "tags": ["spinner"], "layout": "center",
  "options": [{ "key": "--size", "label": "Size", "min": 40, "max": 200, "step": 10, "unit": "px" }] }
-->
<style>.px-orbit-loader { --size: 110px; ... }</style>
<div class="px-orbit-loader">...</div>
```

To add one, create `library/<group>/<id>.html`, give its root the class `px-<id>`, and style only inside it. Options name a CSS variable or a `data-` attribute that is already in the code.

## Theme variables

`--bg`, `--surface`, `--text`, `--muted`, `--line`, `--accent`, `--on-accent`, `--radius`, `--display`, `--body`, and `--t`, which multiplies durations. Copied code includes the ones it uses. Fonts are named but not included.

## Run it

You need Node.js 24 or later.

```bash
npm install
npm run dev
```

## Checks

```bash
npx playwright install chromium
npm test
npm run check
```

`npm run check` writes the copied code of each component to an empty folder, opens it with the network off, and fails on script errors, requests, sideways scrolling at 320 to 1280 px, invisible output, clashes between two copies, or accessibility violations (axe). It repeats this in a dark theme with every option at its limit and motion reduced. `npm test` covers the library's rules, the site, and the behaviour of the more complex components.

## Limits

- The components are written for current browsers. A few effects, such as scroll-driven animation, are left out where a browser does not support them.
- The checks run in Chromium only.
- Data in charts, prices, names and quotes are samples.

## Licence

[MIT](LICENSE)
