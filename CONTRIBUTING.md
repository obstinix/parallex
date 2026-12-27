# Contributing to Parallex

Fixes, new components, better documentation and problem reports are all welcome. This page covers how to do each one, and what the automatic checks expect.

- [Report a problem](#report-a-problem)
- [Set up](#set-up)
- [Fix or improve something](#fix-or-improve-something)
- [Add a component](#add-a-component)
- [Rules for components](#rules-for-components)
- [Before you open a pull request](#before-you-open-a-pull-request)

## Report a problem

[Open an issue](https://github.com/obstinix/parallex/issues) and include:

1. the name of the component or the address of the page;
2. what you did, what you expected and what happened;
3. your browser, its version and your device;
4. for a wrong copy, the code you copied and the look and options you had chosen.

## Set up

You need [Node.js](https://nodejs.org) 24 and Git. Fork the repository, then:

```bash
git clone https://github.com/<your-name>/parallex.git
cd parallex
npm install
npx playwright install chromium
npm run dev
```

To test with a Chrome that is already installed, skip the Playwright line and set `PW_CHANNEL=chrome`.

## Fix or improve something

1. Make a branch from `main`, such as `fix/ticket-notch`.
2. Change one thing at a time. Small pull requests are easier to check.
3. Fix a component in its own file in [`library/`](library). The preview, the copied code, the React version and the prompts all follow from it.
4. If you fix a bug, add a test that fails without your change where you can.

For a large change, open an issue first so that nobody does the work twice.

## Add a component

**1. Create the file.** Make `library/<group>/<name>.html`. The file name becomes the class, `px-<name>`. It holds a header, then style, markup and script:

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

**2. Give it a poster.** Add it to [`src/stages.ts`](src/stages.ts): its size on the wall, zoom, palette, and how it plays by itself.

**3. Check it alone.** This runs its copied code in an empty folder with the network off:

```bash
npm run check -- orbit-loader
```

**4. Bring the documents up to date.** These write the gallery and the measured numbers:

```bash
node scripts/gallery.ts pictures
node scripts/measure.ts write
```

The tests also compare the totals under "At a glance" in the README and name the line that is out of date.

If you replace a component, add its old name to [`src/moved.ts`](src/moved.ts) so that its links lead to the new one.

## Rules for components

The tests hold every component to these:

- Style only inside `.px-<name>`. Load nothing from anywhere.
- Work twice on one page, from 320 px wide, in light and in dark.
- Ask about reduced motion if something travels across the screen.
- Use no native dropdown, and never build a CSS variable's name while running.
- Do something no other component does. A test compares the words that few components share, and fails when two have 60% or more of them in common.

These need your own judgement:

- **Write it yourself.** Do not copy paid or restricted components from other libraries.
- **Check the licence** of anything you bring in, and name it in the README. Draw pictures in code where you can.
- **Use real controls.** Buttons, links, inputs and dialogs should be the HTML ones.
- **Try it with a keyboard.** Whatever can be dragged should also work with the arrow keys.
- **Use invented names and numbers** in examples, never real people or companies.

## Before you open a pull request

- [ ] `npm run build` finishes
- [ ] `npm test` passes
- [ ] `npm run check -- <name>` passes for each component you touched
- [ ] You tried it with a keyboard and at phone width
- [ ] The description says what changed and why, with a picture if it can be seen

GitHub runs the same checks on every pull request, including the isolated check of the whole library.

By contributing, you agree that your work is published under the [MIT licence](LICENSE).
