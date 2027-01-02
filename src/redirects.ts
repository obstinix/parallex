const same: Record<string, string> = {
  'needle-field': 'filings',
  constellation: 'filings',
  'reorder-list': 'sortable-list',
  'growing-card': 'expanding-card',
  'knob-dial': 'dial',
  'rolling-counter': 'rolling-number',
  'counted-facts': 'rolling-number',
  'bottom-sheet': 'sheet-with-stops',
  'delete-dialog': 'dialog-from-trigger',
  'exploded-layers': 'exploded-view',
  'solid-viewer': 'turntable',
  'weight-wave': 'weight-by-distance',
  'pinned-steps': 'pinned-story',
  'volume-steps': 'volume',
  'endless-band': 'draggable-ticker',
  'magnetic-button': 'snap-to-target',
  'zoom-through': 'opening-mask',
  globe: 'sphere',
  'quick-look': 'shared-element',
};

const nowIn: Record<string, string[]> = {
  field: [
    'flow-field', 'game-of-life', 'halftone', 'lava-shapes', 'maze-walk', 'mirror-room', 'moire-rings', 'paper-boids',
    'paper-relief', 'ripple-tank', 'rolling-lines', 'slow-rain', 'turning-tiles', 'warp-tunnel', 'woven-threads', 'bulging-board',
    'contour-map', 'fish-scales', 'quarter-tiles', 'shaded-dots', 'stacked-cubes', 'sun-rays', 'terrazzo-floor', 'wood-rings',
    'cut-paper', 'graph-paper',
  ],
  text: [
    'baseline-wave', 'block-shadow-type', 'crawl', 'crossed-out', 'falling-letters', 'footnote-margin', 'letter-flip',
    'line-reveal', 'liquid-type', 'marker-highlight', 'peeling-headline', 'ring-text', 'signal-decode', 'size-by-voice',
    'slat-type', 'split-flap', 'typed-lines', 'window-letters', 'word-rotor', 'liquid-shader', 'decoder',
  ],
  gallery: [
    'before-after', 'blinds-gallery', 'card-stack-shuffle', 'dial-lock', 'flip-card', 'hand-of-cards', 'letter-envelope',
    'magnet-letters', 'pairs-game', 'peel-corner', 'poster-wall', 'pull-drawer', 'scratch-card', 'swipe-deck', 'tilt-card',
    'window-card', 'zoom-tiles',
  ],
  scroll: [
    'booking-hero', 'editorial-index', 'ferry-diorama', 'giant-word', 'launch-countdown', 'magazine-cover', 'map-hero',
    'numbers-hero', 'product-anatomy', 'search-first', 'split-doors', 'terminal-hero', 'ticket-wall', 'typed-question',
    'counting-road', 'drawn-path', 'flip-calendar', 'opposing-rows', 'parallax-layers', 'progress-dial', 'reading-ink',
    'shutter-chapters', 'sideways-gallery', 'stacking-notes', 'tunnel-type',
  ],
  'layout-and-lists': [
    'article-row', 'boarding-pass', 'bookmark-shelf', 'coin-jar', 'event-ticket', 'itemised-receipt', 'job-notice',
    'library-slip', 'loyalty-stamps', 'match-score', 'moon-tonight', 'person-card', 'plant-label', 'playlist-card',
    'podcast-episode', 'postcard', 'recipe-card', 'swatch-product', 'tide-card', 'weather-week', 'curtain-footer',
    'folding-footer', 'last-word', 'newsletter-close', 'night-street', 'one-line-footer', 'open-now', 'receipt-footer',
    'site-index', 'tide-footer', 'big-question', 'closing-call', 'crew-wall', 'day-programme', 'faq-search', 'feature-pairs',
    'how-it-goes', 'letter-section', 'material-list', 'picture-mosaic', 'spec-drawing', 'story-years', 'value-ladder',
    'what-changed', 'where-we-are', 'account-menu', 'command-palette', 'curtain-menu', 'dial-menu', 'file-tree',
    'folding-breadcrumb', 'icon-rail', 'language-switch', 'letter-index', 'mega-menu', 'overflow-tabs', 'page-minimap',
    'pagination', 'peek-pager', 'preview-links', 'radial-menu', 'responsive-bar', 'section-spy', 'sliding-tabs', 'step-tracker',
    'thumb-dock', 'quote-wall',
  ],
  'buttons-and-switches': [
    'arrow-pass', 'async-button', 'basket-stepper', 'clap-counter', 'copy-button', 'download-fill', 'follow-toggle',
    'hold-to-confirm', 'ink-press', 'key-cap', 'pull-to-send', 'record-button', 'scribble-ring', 'segmented-choice',
    'shutter-link', 'slide-to-start', 'split-button', 'stamp-button', 'tear-off', 'bin-drop', 'day-night-switch', 'drag-clock',
    'drawn-check', 'growing-search', 'half-star-rating', 'ink-reveal', 'lamp-cord', 'like-burst', 'lock-toggle', 'menu-cross',
    'number-stepper', 'reaction-bar', 'show-password', 'slat-wipe', 'swipe-row', 'tally-marks', 'ticket-tear', 'undo-toast',
    'x-ray-lens',
  ],
  overlays: [
    'consent-panel', 'crop-picture', 'first-steps', 'photo-lightbox', 'share-sheet', 'shortcut-sheet', 'side-drawer',
    'story-viewer', 'top-notice', 'type-to-confirm', 'anchored-tip', 'context-menu', 'guided-tour', 'hot-spots', 'person-peek',
    'pointer-label', 'slider-bubble', 'term-note', 'unit-peek', 'why-disabled',
  ],
  'forms-and-numbers': [
    'activity-feed', 'arc-gauge', 'data-table', 'funnel-steps', 'goal-thermometer', 'inbox-rows', 'line-chart', 'log-stream',
    'metric-with-context', 'ranked-bars', 'shift-handover', 'stock-levels', 'storage-meter', 'task-board', 'uptime-bars',
    'week-planner', 'year-heatmap', 'address-lines', 'budget-split', 'choice-tree', 'colour-mixer', 'file-drop',
    'filter-combobox', 'growing-note', 'guest-counter', 'inline-edit', 'mood-slider', 'one-time-code', 'password-coach',
    'price-range', 'repeat-days', 'seat-picker', 'sign-in', 'signature-pad', 'stay-dates', 'step-form', 'swap-currency',
    'switch-list', 'tag-field', 'wheel-time', 'credit-packs', 'donation-picker', 'fair-price', 'feature-matrix', 'menu-board',
    'plan-columns', 'seats-total', 'single-offer', 'two-way-compare', 'usage-slider', 'beeswarm', 'brush-scatter', 'bubble-pack',
    'budget-treemap', 'candle-chart', 'flight-arcs', 'flow-sankey', 'force-network', 'fourier-drawing', 'gantt-plan', 'hex-map',
    'pendulum-wave', 'population-pyramid', 'radar-compare', 'slope-chart', 'sorting', 'sun-hours', 'waffle-share', 'word-flow',
  ],
  'loading-and-3d': [
    'boiling-pot', 'build-steps', 'honest-progress', 'knitting', 'lighthouse-beam', 'marble-run', 'morse-wait', 'orbit-loader',
    'sand-timer', 'shape-shift', 'skeleton-list', 'stacking-plates', 'type-press', 'typing-indicator', 'unfolding-square',
    'coin-toss', 'cube-rooms', 'dice-roll', 'fold-poster', 'helix-ladder', 'lattice-wave', 'little-town', 'moebius-walk',
    'paper-plane-fold', 'picture-ring', 'pop-up-book', 'record-crate', 'terrain-flight', 'turning-page', 'word-drum',
  ],
};

const group = (name: string) => `/components/?group=${name}`;
const moved = (source: string, destination: string) => ({ source, destination, permanent: true });

export const redirects = [
  ...Object.entries(same).map(([id, now]) => moved(`/c/${id}/`, `/components/${now}/`)),
  ...Object.entries(nowIn).flatMap(([name, ids]) => ids.map((id) => moved(`/c/${id}/`, group(name)))),
  moved('/c/:id/', '/components/'),
  moved('/c/', '/components/'),
  moved('/library/', '/components/'),
  moved('/studio/', '/components/'),
];
