<p align="center"><img src="assets/readme/banner.webp" width="100%" alt="Parallex: a finished page pulled apart into its layers, in front of the wordmark"></p>

<p align="center"><b>326 interface components and visual effects you can see, change, copy and rebuild.</b><br>Plain HTML, CSS and JavaScript. One file each. No dependencies.</p>

<p align="center"><a href="https://parallex-v3.vercel.app"><b>Open the site</b></a> | <a href="#gallery">Gallery</a> | <a href="#quick-start">Quick start</a> | <a href="#the-look">Theming</a> | <a href="#add-a-component">Add a component</a> | <a href="#limits">Limits</a> | <a href="LICENSE">MIT licence</a></p>

Every interface is a stack: a background, cards, type, buttons and motion. Parallex takes one apart in front of you, shows the real code of each layer, and puts it back together as another page you can copy.

<img src="assets/readme/opening.webp" width="100%" alt="The opening: a page stands in five plates, is turned, a plate is opened and used, and the plates close into a new page">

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
| Components | 326, in 20 groups |
| Signature pieces | 24, made to be shared |
| Need no script at all | 35 |
| Adjustable | 120 controls on 104 components |
| React versions | All 326 |
| Dependencies of a component | None |
| Size of one component | 0.4 to 7.6 KB, half of them under 2.6 KB, before compression |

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
| Opening | A real page as five solid plates in a row. Drag to turn it, point at a plate to part the others, press one to open it. An opened plate faces you, everything on it works, and its panel has the code and a control that changes it. A slider or the scroll pushes the plates together into a page you can copy. |
| Home | Under the opening: six live pieces, a bench where you change a piece and take it as a file, as React or as a prompt, one piece in eight palettes, and an index of every kind. |
| Library | A wall of live posters. Pointing at one lifts it from the page and offers its code. Pieces play while they are in view and follow your pointer. Search, filter by group or effect, and save pieces in your browser. |
| Find | <kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>⌘</kbd> <kbd>K</kbd> opens a search from any page. |
| Component page | A large live stage. Moving a control marks the line of code it changes. Arrow keys turn to the next piece. |
| Studio | Tries a look on four pages made of components: a website, a dashboard, a shop and forms. Whole looks to start from, shuffle, undo, measured contrast, a link that carries the look, and four exports. |
| Docs | Builds a first page with you, live, and covers theming, options, Tailwind, React, shortcuts and what to do when something is off. |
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
<summary><b>3D</b>, 18</summary>

![3D](assets/readme/three-d.webp)

[Record crate](library/three-d/record-crate.html) | [Picture ring](library/three-d/picture-ring.html) | [Folding poster](library/three-d/fold-poster.html) | [Turning page](library/three-d/turning-page.html) | [Terrain flight](library/three-d/terrain-flight.html) | [Solid viewer](library/three-d/solid-viewer.html) | [Dotted globe](library/three-d/globe.html) | [Exploded layers](library/three-d/exploded-layers.html) | [Turning helix](library/three-d/helix-ladder.html) | [Folding steps](library/three-d/paper-plane-fold.html) | [Word drum](library/three-d/word-drum.html) | [Little town](library/three-d/little-town.html) | [Room cube](library/three-d/cube-rooms.html) | [Coin toss](library/three-d/coin-toss.html) | [Endless band walk](library/three-d/moebius-walk.html) | [Dice](library/three-d/dice-roll.html) | [Pop-up book](library/three-d/pop-up-book.html) | [Lattice wave](library/three-d/lattice-wave.html)

</details>
<details>
<summary><b>Animated backgrounds</b>, 16</summary>

![Animated backgrounds](assets/readme/animated-backgrounds.webp)

[Halftone sculpture](library/animated-backgrounds/halftone.html) | [Needle field](library/animated-backgrounds/needle-field.html) | [Paper relief](library/animated-backgrounds/paper-relief.html) | [Rolling lines](library/animated-backgrounds/rolling-lines.html) | [Flow field](library/animated-backgrounds/flow-field.html) | [Game of Life](library/animated-backgrounds/game-of-life.html) | [Warp tunnel](library/animated-backgrounds/warp-tunnel.html) | [Turning tiles](library/animated-backgrounds/turning-tiles.html) | [Slow rain](library/animated-backgrounds/slow-rain.html) | [Moiré rings](library/animated-backgrounds/moire-rings.html) | [Paper birds](library/animated-backgrounds/paper-boids.html) | [Maze that draws itself](library/animated-backgrounds/maze-walk.html) | [Ripple tank](library/animated-backgrounds/ripple-tank.html) | [Mirror room](library/animated-backgrounds/mirror-room.html) | [Woven threads](library/animated-backgrounds/woven-threads.html) | [Merging drops](library/animated-backgrounds/lava-shapes.html)

</details>
<details>
<summary><b>Buttons</b>, 20</summary>

![Buttons](assets/readme/buttons.webp)

[Magnetic button](library/buttons/magnetic-button.html) | [Async button](library/buttons/async-button.html) | [Clap counter](library/buttons/clap-counter.html) | [Copy button](library/buttons/copy-button.html) | [Hold to confirm](library/buttons/hold-to-confirm.html) | [Segmented choice](library/buttons/segmented-choice.html) | [Split button](library/buttons/split-button.html) | [Arrow pass](library/buttons/arrow-pass.html) | [Ink press](library/buttons/ink-press.html) | [Pull to send](library/buttons/pull-to-send.html) | [Slide to start](library/buttons/slide-to-start.html) | [Follow toggle](library/buttons/follow-toggle.html) | [Download fill](library/buttons/download-fill.html) | [Tear-off tabs](library/buttons/tear-off.html) | [Key cap](library/buttons/key-cap.html) | [Record button](library/buttons/record-button.html) | [Stamp button](library/buttons/stamp-button.html) | [Shutter link](library/buttons/shutter-link.html) | [Basket stepper](library/buttons/basket-stepper.html) | [Scribble ring](library/buttons/scribble-ring.html)

</details>
<details>
<summary><b>Cards</b>, 20</summary>

![Cards](assets/readme/cards.webp)

[Event ticket](library/cards/event-ticket.html) | [Product card with swatches](library/cards/swatch-product.html) | [Article card](library/cards/article-row.html) | [Itemised receipt](library/cards/itemised-receipt.html) | [Person card](library/cards/person-card.html) | [Tide card](library/cards/tide-card.html) | [Weather week](library/cards/weather-week.html) | [Match score](library/cards/match-score.html) | [Podcast episode](library/cards/podcast-episode.html) | [Job notice](library/cards/job-notice.html) | [Playlist card](library/cards/playlist-card.html) | [Savings jar](library/cards/coin-jar.html) | [Postcard](library/cards/postcard.html) | [Boarding pass](library/cards/boarding-pass.html) | [Moon tonight](library/cards/moon-tonight.html) | [Plant label](library/cards/plant-label.html) | [Recipe card](library/cards/recipe-card.html) | [Library slip](library/cards/library-slip.html) | [Loyalty stamps](library/cards/loyalty-stamps.html) | [Book spines](library/cards/bookmark-shelf.html)

</details>
<details>
<summary><b>Dashboard</b>, 17</summary>

![Dashboard](assets/readme/dashboard.webp)

[Sortable table](library/dashboard/data-table.html) | [Activity feed](library/dashboard/activity-feed.html) | [Arc gauge](library/dashboard/arc-gauge.html) | [Metric with context](library/dashboard/metric-with-context.html) | [Line chart](library/dashboard/line-chart.html) | [Ranked bars](library/dashboard/ranked-bars.html) | [Task board](library/dashboard/task-board.html) | [Year heatmap](library/dashboard/year-heatmap.html) | [Goal thermometer](library/dashboard/goal-thermometer.html) | [Stock levels](library/dashboard/stock-levels.html) | [Log stream](library/dashboard/log-stream.html) | [Funnel](library/dashboard/funnel-steps.html) | [Shift handover](library/dashboard/shift-handover.html) | [Uptime bars](library/dashboard/uptime-bars.html) | [Storage meter](library/dashboard/storage-meter.html) | [Inbox](library/dashboard/inbox-rows.html) | [Week planner](library/dashboard/week-planner.html)

</details>
<details>
<summary><b>Footers</b>, 10</summary>

![Footers](assets/readme/footers.webp)

[Curtain footer](library/footers/curtain-footer.html) | [Newsletter footer](library/footers/newsletter-close.html) | [Opening hours footer](library/footers/open-now.html) | [Site index footer](library/footers/site-index.html) | [Folding footer](library/footers/folding-footer.html) | [Rising footer](library/footers/tide-footer.html) | [One line footer](library/footers/one-line-footer.html) | [Night street](library/footers/night-street.html) | [Last word](library/footers/last-word.html) | [Receipt footer](library/footers/receipt-footer.html)

</details>
<details>
<summary><b>Forms</b>, 24</summary>

![Forms](assets/readme/forms.webp)

[Filter combobox](library/forms/filter-combobox.html) | [One-time code](library/forms/one-time-code.html) | [File drop](library/forms/file-drop.html) | [Password coach](library/forms/password-coach.html) | [Price range](library/forms/price-range.html) | [Sign-in form](library/forms/sign-in.html) | [Stay dates](library/forms/stay-dates.html) | [Step form](library/forms/step-form.html) | [Tag field](library/forms/tag-field.html) | [Growing note](library/forms/growing-note.html) | [Signature pad](library/forms/signature-pad.html) | [Address on an envelope](library/forms/address-lines.html) | [Seat picker](library/forms/seat-picker.html) | [Edit in place](library/forms/inline-edit.html) | [Switch list](library/forms/switch-list.html) | [Time wheel](library/forms/wheel-time.html) | [Colour mixer](library/forms/colour-mixer.html) | [Currency swap](library/forms/swap-currency.html) | [Repeat on days](library/forms/repeat-days.html) | [Guest counter](library/forms/guest-counter.html) | [Budget split](library/forms/budget-split.html) | [Knob](library/forms/knob-dial.html) | [Mood slider](library/forms/mood-slider.html) | [Choice tree](library/forms/choice-tree.html)

</details>
<details>
<summary><b>Heroes</b>, 14</summary>

![Heroes](assets/readme/heroes.webp)

[Product anatomy hero](library/heroes/product-anatomy.html) | [Editorial hero](library/heroes/editorial-index.html) | [Search-first hero](library/heroes/search-first.html) | [Launch countdown hero](library/heroes/launch-countdown.html) | [Terminal hero](library/heroes/terminal-hero.html) | [One question](library/heroes/typed-question.html) | [Map hero](library/heroes/map-hero.html) | [Giant word](library/heroes/giant-word.html) | [Magazine cover](library/heroes/magazine-cover.html) | [Split doors](library/heroes/split-doors.html) | [Ferry diorama](library/heroes/ferry-diorama.html) | [Clock hero](library/heroes/numbers-hero.html) | [Programme hero](library/heroes/ticket-wall.html) | [Booking hero](library/heroes/booking-hero.html)

</details>
<details>
<summary><b>Interactive cards</b>, 18</summary>

![Interactive cards](assets/readme/interactive-cards.webp)

[Poster wall](library/interactive-cards/poster-wall.html) | [Tilt card](library/interactive-cards/tilt-card.html) | [Swipe deck](library/interactive-cards/swipe-deck.html) | [Blinds gallery](library/interactive-cards/blinds-gallery.html) | [Before and after](library/interactive-cards/before-after.html) | [Growing card](library/interactive-cards/growing-card.html) | [Flip card](library/interactive-cards/flip-card.html) | [Window card](library/interactive-cards/window-card.html) | [Letter in an envelope](library/interactive-cards/letter-envelope.html) | [Peel corner](library/interactive-cards/peel-corner.html) | [Zoom tiles](library/interactive-cards/zoom-tiles.html) | [Scratch card](library/interactive-cards/scratch-card.html) | [Pull drawer](library/interactive-cards/pull-drawer.html) | [Pairs game](library/interactive-cards/pairs-game.html) | [Combination lock](library/interactive-cards/dial-lock.html) | [Hand of cards](library/interactive-cards/hand-of-cards.html) | [Shuffled stack](library/interactive-cards/card-stack-shuffle.html) | [Magnet letters](library/interactive-cards/magnet-letters.html)

</details>
<details>
<summary><b>Landing sections</b>, 15</summary>

![Landing sections](assets/readme/landing-sections.webp)

[Searchable questions](library/landing-sections/faq-search.html) | [Closing call](library/landing-sections/closing-call.html) | [Feature pairs](library/landing-sections/feature-pairs.html) | [Story in years](library/landing-sections/story-years.html) | [Day programme](library/landing-sections/day-programme.html) | [How it goes](library/landing-sections/how-it-goes.html) | [Where we are](library/landing-sections/where-we-are.html) | [The usual doubts](library/landing-sections/big-question.html) | [A letter](library/landing-sections/letter-section.html) | [Material list](library/landing-sections/material-list.html) | [Picture mosaic](library/landing-sections/picture-mosaic.html) | [Promises](library/landing-sections/value-ladder.html) | [Measured drawing](library/landing-sections/spec-drawing.html) | [Crew wall](library/landing-sections/crew-wall.html) | [What changed](library/landing-sections/what-changed.html)

</details>
<details>
<summary><b>Loaders</b>, 15</summary>

![Loaders](assets/readme/loaders.webp)

[Shape shift](library/loaders/shape-shift.html) | [Build steps](library/loaders/build-steps.html) | [Honest progress bar](library/loaders/honest-progress.html) | [Orbit loader](library/loaders/orbit-loader.html) | [Skeleton list](library/loaders/skeleton-list.html) | [Typing indicator](library/loaders/typing-indicator.html) | [Stacking plates](library/loaders/stacking-plates.html) | [Knitting](library/loaders/knitting.html) | [Type press](library/loaders/type-press.html) | [Marble run](library/loaders/marble-run.html) | [Boiling pot](library/loaders/boiling-pot.html) | [Lighthouse beam](library/loaders/lighthouse-beam.html) | [Morse](library/loaders/morse-wait.html) | [Unfolding square](library/loaders/unfolding-square.html) | [Sand timer](library/loaders/sand-timer.html)

</details>
<details>
<summary><b>Micro interactions</b>, 22</summary>

![Micro interactions](assets/readme/micro-interactions.webp)

[X-ray lens](library/micro-interactions/x-ray-lens.html) | [Slat wipe](library/micro-interactions/slat-wipe.html) | [Ink reveal](library/micro-interactions/ink-reveal.html) | [Number stepper](library/micro-interactions/number-stepper.html) | [Day and night switch](library/micro-interactions/day-night-switch.html) | [Drawn check](library/micro-interactions/drawn-check.html) | [Half-star rating](library/micro-interactions/half-star-rating.html) | [Reorder list](library/micro-interactions/reorder-list.html) | [Undo toast](library/micro-interactions/undo-toast.html) | [Swipe row](library/micro-interactions/swipe-row.html) | [Tear a ticket](library/micro-interactions/ticket-tear.html) | [Volume steps](library/micro-interactions/volume-steps.html) | [Lamp cord](library/micro-interactions/lamp-cord.html) | [Drop in the bin](library/micro-interactions/bin-drop.html) | [Like burst](library/micro-interactions/like-burst.html) | [Menu to cross](library/micro-interactions/menu-cross.html) | [Reactions](library/micro-interactions/reaction-bar.html) | [Lock](library/micro-interactions/lock-toggle.html) | [Tally marks](library/micro-interactions/tally-marks.html) | [Growing search](library/micro-interactions/growing-search.html) | [Set the clock](library/micro-interactions/drag-clock.html) | [Peeking eye](library/micro-interactions/show-password.html)

</details>
<details>
<summary><b>Modals</b>, 13</summary>

![Modals](assets/readme/modals.webp)

[Photo lightbox](library/modals/photo-lightbox.html) | [Bottom sheet](library/modals/bottom-sheet.html) | [Consent panel](library/modals/consent-panel.html) | [Delete dialog](library/modals/delete-dialog.html) | [Side drawer](library/modals/side-drawer.html) | [Share sheet](library/modals/share-sheet.html) | [Quick look](library/modals/quick-look.html) | [Type to confirm](library/modals/type-to-confirm.html) | [Crop a picture](library/modals/crop-picture.html) | [First steps](library/modals/first-steps.html) | [Story viewer](library/modals/story-viewer.html) | [Top notice](library/modals/top-notice.html) | [Shortcut sheet](library/modals/shortcut-sheet.html)

</details>
<details>
<summary><b>Navigation</b>, 21</summary>

![Navigation](assets/readme/navigation.webp)

[Dial menu](library/navigation/dial-menu.html) | [File tree](library/navigation/file-tree.html) | [Command palette](library/navigation/command-palette.html) | [Folding breadcrumb](library/navigation/folding-breadcrumb.html) | [Mega menu](library/navigation/mega-menu.html) | [Pagination](library/navigation/pagination.html) | [Responsive bar](library/navigation/responsive-bar.html) | [Section spy](library/navigation/section-spy.html) | [Sliding tabs](library/navigation/sliding-tabs.html) | [Thumb dock](library/navigation/thumb-dock.html) | [Language switch](library/navigation/language-switch.html) | [Radial menu](library/navigation/radial-menu.html) | [Peek pager](library/navigation/peek-pager.html) | [Links with a preview](library/navigation/preview-links.html) | [Icon rail](library/navigation/icon-rail.html) | [Account menu](library/navigation/account-menu.html) | [Page minimap](library/navigation/page-minimap.html) | [Tabs that fit](library/navigation/overflow-tabs.html) | [Curtain menu](library/navigation/curtain-menu.html) | [Step tracker](library/navigation/step-tracker.html) | [Letter index](library/navigation/letter-index.html)

</details>
<details>
<summary><b>Pricing</b>, 10</summary>

![Pricing](assets/readme/pricing.webp)

[Donation picker](library/pricing/donation-picker.html) | [Usage pricing](library/pricing/usage-slider.html) | [Feature matrix](library/pricing/feature-matrix.html) | [Plan columns](library/pricing/plan-columns.html) | [Pay what is fair](library/pricing/fair-price.html) | [Single offer](library/pricing/single-offer.html) | [Menu board](library/pricing/menu-board.html) | [Seats and total](library/pricing/seats-total.html) | [Credit packs](library/pricing/credit-packs.html) | [This or that](library/pricing/two-way-compare.html)

</details>
<details>
<summary><b>Scroll</b>, 13</summary>

![Scroll](assets/readme/scroll.webp)

[Parallax harbour](library/scroll/parallax-layers.html) | [Tunnel type](library/scroll/tunnel-type.html) | [Sideways gallery](library/scroll/sideways-gallery.html) | [Drawn path](library/scroll/drawn-path.html) | [Pinned steps](library/scroll/pinned-steps.html) | [Reading ink](library/scroll/reading-ink.html) | [Stacking notes](library/scroll/stacking-notes.html) | [Reading dial](library/scroll/progress-dial.html) | [Opposing rows](library/scroll/opposing-rows.html) | [Shutter chapters](library/scroll/shutter-chapters.html) | [Flip through a year](library/scroll/flip-calendar.html) | [Counting road](library/scroll/counting-road.html) | [Zoom through](library/scroll/zoom-through.html)

</details>
<details>
<summary><b>Static backgrounds</b>, 9</summary>

![Static backgrounds](assets/readme/static-backgrounds.webp)

[Contour map](library/static-backgrounds/contour-map.html) | [Stacked cubes](library/static-backgrounds/stacked-cubes.html) | [Fish scales](library/static-backgrounds/fish-scales.html) | [Wood rings](library/static-backgrounds/wood-rings.html) | [Quarter tiles](library/static-backgrounds/quarter-tiles.html) | [Terrazzo](library/static-backgrounds/terrazzo-floor.html) | [Shaded dots](library/static-backgrounds/shaded-dots.html) | [Bulging board](library/static-backgrounds/bulging-board.html) | [Sun rays](library/static-backgrounds/sun-rays.html)

</details>
<details>
<summary><b>Text</b>, 22</summary>

![Text](assets/readme/text.webp)

[Slat type](library/text/slat-type.html) | [Split-flap board](library/text/split-flap.html) | [Liquid type](library/text/liquid-type.html) | [Weight wave](library/text/weight-wave.html) | [Line reveal](library/text/line-reveal.html) | [Endless band](library/text/endless-band.html) | [Marker highlight](library/text/marker-highlight.html) | [Rolling counter](library/text/rolling-counter.html) | [Word rotor](library/text/word-rotor.html) | [Baseline wave](library/text/baseline-wave.html) | [Block letters](library/text/block-shadow-type.html) | [Side notes](library/text/footnote-margin.html) | [Paper strips headline](library/text/peeling-headline.html) | [Signal decode](library/text/signal-decode.html) | [Flip headline](library/text/letter-flip.html) | [Second thoughts](library/text/crossed-out.html) | [Falling letters](library/text/falling-letters.html) | [Window letters](library/text/window-letters.html) | [Ring of words](library/text/ring-text.html) | [Rolling credits](library/text/crawl.html) | [Loud and quiet](library/text/size-by-voice.html) | [Typed lines](library/text/typed-lines.html)

</details>
<details>
<summary><b>Tooltips</b>, 10</summary>

![Tooltips](assets/readme/tooltips.webp)

[Anchored tip](library/tooltips/anchored-tip.html) | [Context menu](library/tooltips/context-menu.html) | [Guided tour](library/tooltips/guided-tour.html) | [Term note](library/tooltips/term-note.html) | [Unit peek](library/tooltips/unit-peek.html) | [Pointer label](library/tooltips/pointer-label.html) | [Slider bubble](library/tooltips/slider-bubble.html) | [Why it is off](library/tooltips/why-disabled.html) | [Person peek](library/tooltips/person-peek.html) | [Hot spots](library/tooltips/hot-spots.html)

</details>
<details>
<summary><b>Visualizations</b>, 19</summary>

![Visualizations](assets/readme/visualizations.webp)

[Brush scatter](library/visualizations/brush-scatter.html) | [Budget treemap](library/visualizations/budget-treemap.html) | [Flow diagram](library/visualizations/flow-sankey.html) | [Force network](library/visualizations/force-network.html) | [Fourier drawing](library/visualizations/fourier-drawing.html) | [Sorting, step by step](library/visualizations/sorting.html) | [Pendulum wave](library/visualizations/pendulum-wave.html) | [Daylight year](library/visualizations/sun-hours.html) | [Waffle chart](library/visualizations/waffle-share.html) | [Hexagon map](library/visualizations/hex-map.html) | [Candle chart](library/visualizations/candle-chart.html) | [Radar](library/visualizations/radar-compare.html) | [Arcs between words](library/visualizations/flight-arcs.html) | [River of counts](library/visualizations/word-flow.html) | [Packed bubbles](library/visualizations/bubble-pack.html) | [Slope chart](library/visualizations/slope-chart.html) | [Beeswarm](library/visualizations/beeswarm.html) | [Project plan](library/visualizations/gantt-plan.html) | [Age pyramid](library/visualizations/population-pyramid.html)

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

The opening uses the same files. It mounts the components inside one shared 3D space and only moves the plates they stand on. Opening a plate undoes the turn of the row, so it ends up facing you.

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
- **Tailwind**, a theme for Tailwind CSS 4 that adds classes such as `bg-surface` and `text-ink` on top of the same variables.
- **Tokens**, a JSON file in the format of the [Design Tokens Community Group](https://www.designtokens.org).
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
- Do something no other component does. A test compares the words that few components share and fails when two have more than 60% of them in common.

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
| `SHARD=1/4 npm run check` | Runs one of four parts, as the automatic checks do on four machines |
| `npm test` | Tests the library's rules, the site, the React versions and the complex components |
| `node scripts/sheet.ts out.png globe tilt-card` | Draws a contact sheet of the components you name |
| `node scripts/gallery.ts pictures` | Draws the pictures and writes the lists on this page |
| `node scripts/forward.ts folder` | Writes the pages that lead from the old address to the new one |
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
│   ├── floors.tsx         the home page under the opening
│   ├── scene.ts           the plates of the opening, and the hands that move them
│   ├── page.ts            the page that is pulled apart, and its copyable file
│   ├── mount.ts           runs a component inside the page itself
│   ├── library.tsx        the wall, search and filters
│   ├── detail.tsx         the page of one component
│   ├── preview.tsx        previews in frames, and how they play
│   ├── studio.tsx         the Studio
│   ├── showcase.ts        the four pages inside the Studio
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
- the site: search, filters, saving, the finder, old links, the Studio, the exports, the docs, and the opening at desktop and phone width: turned, fanned, opened, used, closed and copied;
- the layout: no header is cut off, no page is wider than a small phone, and the opening keeps clear of the title in four laptop windows;
- the page the opening gives away, opened by itself.

GitHub runs both on every pull request and every push to `main`.

## Accessibility and motion

- Controls are real buttons, links, inputs and dialogs wherever HTML has them.
- Dials, crates, lenses and walls that you can drag also work with the arrow keys.
- With `prefers-reduced-motion`, whatever travels or spins holds still or changes at once. Clocks and progress keep running, because there the change is the content.
- Canvas and shader pieces stop drawing while they are off screen. The shaders have a plain fallback without WebGL.

An automatic check finds many problems, not all of them. Test your finished page with a keyboard and a screen reader.

## Size and speed

Measured on the finished build at 1440 by 900, first visit, three seconds after loading, with text files compressed. That includes the live previews on the first screen:

| Page | Downloaded |
|---|---|
| Home | 244 KB |
| Library | 250 KB |
| Docs | 345 KB |
| Studio | 539 KB |

The Studio is larger because it shows every typeface at once. Previews on the wall exist only near the screen, and the wall grows by 60 pieces when you ask. The code of a component is loaded when its preview is.

## Hosting

The build is a folder of static files. There is no server, database or account.

- **Vercel:** the site lives at [parallex-v3.vercel.app](https://parallex-v3.vercel.app). [`vercel.json`](vercel.json) holds the settings. For your own copy, import the repository and deploy.
- **GitHub Pages:** only forwards the old addresses. [`scripts/forward.ts`](scripts/forward.ts) writes one page for each, and the [workflow](.github/workflows/ci.yml) publishes them after the checks pass.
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
