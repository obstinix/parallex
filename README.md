<div align="center">

<a href="https://tuggernaut.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/tuggernaut-lockup-dark.svg">
    <img src="assets/brand/tuggernaut-lockup-light.svg" alt="Tuggernaut" width="380">
  </picture>
</a>

### Interface motion you can pick up.

117 animated components for React and plain HTML.<br>
Play with one, change its numbers, and take it with you.

[**Open the site**](https://tuggernaut.vercel.app) · [Components](https://tuggernaut.vercel.app/components/) · [Field](https://tuggernaut.vercel.app/field/) · [License](#license)

<a href="https://tuggernaut.vercel.app">
  <img src="assets/readme/opening.webp" alt="A hand tears a sheet of denim open. Behind it, marbles roll through a machine made of interface components." width="100%">
</a>

</div>

> [!IMPORTANT]
> **The components are free to copy and use, in personal and commercial work. The website is not.**
> Do not recreate this site or its design without my written permission. If it inspired your own design, credit it with a visible link: *Inspired by [Tuggernaut](https://tuggernaut.vercel.app) by Piyush Pandey*. The full terms are [below](#license).

## Take a component

Open any component on the site and choose how you want it.

**With one command**, in a project that uses shadcn:

```sh
npx shadcn@latest add https://tuggernaut.vercel.app/r/polarity-switch.json
```

**By hand.** Copy the React or the HTML version. The HTML version is a single file without dependencies.

**With your coding agent.** Choose Claude Code, Codex, Antigravity, Grok Build (Cursor) or Gemini CLI, and copy a prompt written for it.

## What is in it

| Group | Components | Good ones to start with |
|---|---|---|
| Cloth | 8 | [Tearing cloth](https://tuggernaut.vercel.app/components/tearing-cloth/), [Zip](https://tuggernaut.vercel.app/components/zip/), [Pocket](https://tuggernaut.vercel.app/components/pocket/) |
| Loading and 3D | 10 | [Marble machine](https://tuggernaut.vercel.app/components/marble-machine/), [Music box](https://tuggernaut.vercel.app/components/music-box/), [Folding paper](https://tuggernaut.vercel.app/components/folding-paper/) |
| Overlays | 10 | [Umbrella](https://tuggernaut.vercel.app/components/umbrella/), [Jack in the box](https://tuggernaut.vercel.app/components/jack-in-the-box/), [Toast stack](https://tuggernaut.vercel.app/components/toast-stack/) |
| Field | 8 | [Dissolve and reform](https://tuggernaut.vercel.app/components/dissolve-and-reform/), [Filings](https://tuggernaut.vercel.app/components/filings/), [Words in filings](https://tuggernaut.vercel.app/components/words-in-filings/) |
| Buttons and switches | 12 | [Wax seal](https://tuggernaut.vercel.app/components/wax-seal/), [Split action](https://tuggernaut.vercel.app/components/split-action/), [Pull cord](https://tuggernaut.vercel.app/components/pull-cord/) |
| Forms and numbers | 12 | [Tape measure](https://tuggernaut.vercel.app/components/tape-measure/), [Letter scale](https://tuggernaut.vercel.app/components/letter-scale/), [One-time code](https://tuggernaut.vercel.app/components/one-time-code/) |
| Page transitions | 8 | [Curtain](https://tuggernaut.vercel.app/components/curtain/), [Fold](https://tuggernaut.vercel.app/components/fold/), [Filings wipe](https://tuggernaut.vercel.app/components/filings-wipe/) |
| Gallery | 8 | [Coverflow](https://tuggernaut.vercel.app/components/coverflow/), [Depth of field](https://tuggernaut.vercel.app/components/depth-of-field/), [Helix](https://tuggernaut.vercel.app/components/helix/) |
| Scroll | 8 | [Image sequence](https://tuggernaut.vercel.app/components/image-sequence/), [Stacking sheets](https://tuggernaut.vercel.app/components/stacking-sheets/), [Opening mask](https://tuggernaut.vercel.app/components/opening-mask/) |
| Layout and lists | 9 | [Receipt printer](https://tuggernaut.vercel.app/components/receipt-printer/), [Accordion](https://tuggernaut.vercel.app/components/accordion/), [Filtered grid](https://tuggernaut.vercel.app/components/filtered-grid/) |
| Carousel and ticker | 8 | [Carousel with peeking edges](https://tuggernaut.vercel.app/components/peeking-carousel/), [Crossing tickers](https://tuggernaut.vercel.app/components/crossing-tickers/), [Ticker that leans with scroll speed](https://tuggernaut.vercel.app/components/leaning-ticker/) |
| Cursor | 8 | [Label cursor](https://tuggernaut.vercel.app/components/label-cursor/), [Cursor that carries an item](https://tuggernaut.vercel.app/components/carrying-cursor/), [Trail with mass](https://tuggernaut.vercel.app/components/trail-with-mass/) |
| Text | 8 | [Morphing word](https://tuggernaut.vercel.app/components/morphing-word/), [Typewriter with rhythm](https://tuggernaut.vercel.app/components/typewriter/), [Weight by distance](https://tuggernaut.vercel.app/components/weight-by-distance/) |

<img src="assets/readme/components.webp" alt="Ten of the components: an umbrella that is a menu, a music box, a tape measure, a switch with iron filings around it, a wax seal, a zip with a cow behind it, a paper plane, a leather pocket, a jack in the box and a receipt printer." width="100%">

## What makes it different

- **What you copy is what ran.** The preview runs the same file that the code tab shows, with the values you set.
- **Code and preview point at each other.** Hover a line to see the part it makes, or a part to see its lines.
- **Slow it down.** Run any component at a tenth of its speed, step through its frames, and draw the path it took.
- **Made for everyone.** Every component works with a keyboard and respects reduced motion.

## The site itself

The home page is a sheet of denim that tears where you pull it. Behind it is a marble machine built from the library's own components, and you can move every part while it runs. Then you can sew the cloth up again. The cloth and the marbles are simulated in the browser without a physics or 3D library.

## Run it

You need Node 22.18 or later.

```sh
git clone https://github.com/obstinix/tuggernaut.git
cd tuggernaut
npm install
npm run dev
```

`npm test` runs the unit and browser tests.

## Name and logo

A tug, and a juggernaut: you pull at a corner, and a whole machine starts moving. The logo is a T-shaped marble run that drops one marble at a time.

The project was called Parallex until version 3. Old links lead here.

## License

Tuggernaut has its own [license](LICENSE) with two parts.

| | Components | The website and its design |
|---|---|---|
| Use in your own site or app, also commercially | **Yes** | No |
| Copy and change | **Yes** | Only with my written permission |
| Recreate the pages, the layout or the home page | | **No**, unless I have given written permission |
| Be inspired by it and make something of your own | | **Yes, with visible credit** |
| Credit | Not shown to visitors. Keep the notice if you pass on the source | `Inspired by Tuggernaut (https://tuggernaut.vercel.app) by Piyush Pandey` |

Rebuilding the website out of the free components still counts as recreating it. To ask for permission, [open an issue](https://github.com/obstinix/tuggernaut/issues) and say what you want to use and where.

The name Tuggernaut and the logo are not part of either license.

---

Designed and built by [Piyush Pandey](https://github.com/obstinix).
