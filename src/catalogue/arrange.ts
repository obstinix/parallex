export type Tall = 'strip' | 'low' | 'mid' | 'high' | 'full' | 'fill';
type Spot = [column: number, span: number, tall: Tall, rows?: number];
export type Arrangement = { wide: Spot; medium: Spot; phone: Tall; boxed?: boolean; scrolls?: boolean; moment: number };

export const arrangement: Record<string, Arrangement> = {
  filings: { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'high', boxed: true, moment: 0.8 },
  'words-in-filings': { wide: [1, 7, 'low'], medium: [1, 12, 'low'], phone: 'strip', moment: 0.3 },
  'dissolve-and-reform': { wide: [8, 5, 'mid'], medium: [3, 8, 'mid'], phone: 'mid', moment: 0.28 },

  'endless-grid': { wide: [1, 5, 'fill', 2], medium: [1, 12, 'mid'], phone: 'high', boxed: true, moment: 0.6 },
  sphere: { wide: [6, 7, 'high'], medium: [1, 12, 'high'], phone: 'mid', moment: 0.6 },
  'zoom-into-detail': { wide: [6, 7, 'high'], medium: [1, 12, 'high'], phone: 'mid', moment: 0.01 },

  'draggable-ticker': { wide: [1, 12, 'strip'], medium: [1, 12, 'strip'], phone: 'strip', moment: 0.6 },
  'coupled-carousel': { wide: [1, 5, 'mid'], medium: [1, 5, 'low'], phone: 'mid', boxed: true, moment: 0.98 },
  'snap-carousel': { wide: [6, 7, 'mid'], medium: [6, 7, 'low'], phone: 'mid', moment: 0.4 },

  'pinned-story': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'high', scrolls: true, moment: 0.55 },
  'opening-mask': { wide: [1, 10, 'high'], medium: [1, 12, 'mid'], phone: 'mid', boxed: true, scrolls: true, moment: 0.5 },

  'filings-wipe': { wide: [1, 7, 'high'], medium: [1, 12, 'mid'], phone: 'mid', boxed: true, moment: 0.62 },
  'shared-element': { wide: [8, 5, 'high'], medium: [2, 10, 'high'], phone: 'mid', moment: 0.45 },

  'sortable-list': { wide: [1, 5, 'high'], medium: [1, 6, 'high'], phone: 'high', moment: 0.2 },
  'expanding-card': { wide: [6, 7, 'high'], medium: [7, 6, 'high'], phone: 'high', moment: 0.42 },

  'heat-edge': { wide: [1, 6, 'low'], medium: [1, 6, 'low'], phone: 'low', moment: 0.5 },
  'polarity-switch': { wide: [7, 6, 'low'], medium: [7, 6, 'low'], phone: 'low', moment: 0.9 },

  'dialog-from-trigger': { wide: [1, 8, 'high'], medium: [1, 6, 'high'], phone: 'high', boxed: true, moment: 0.4 },
  'sheet-with-stops': { wide: [9, 4, 'high'], medium: [7, 6, 'high'], phone: 'high', boxed: true, moment: 0.5 },

  'rolling-number': { wide: [1, 7, 'mid'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.6 },
  dial: { wide: [8, 3, 'mid'], medium: [1, 6, 'mid'], phone: 'mid', moment: 0.8 },
  volume: { wide: [11, 2, 'mid'], medium: [7, 6, 'mid'], phone: 'high', moment: 0.4 },

  'exploded-view': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'full', moment: 0.95 },
  turntable: { wide: [4, 6, 'full'], medium: [3, 8, 'high'], phone: 'high', moment: 0.45 },
  'picture-in-filings': { wide: [1, 8, 'high'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.1 },
  'press-ring': { wide: [9, 4, 'high'], medium: [1, 6, 'high'], phone: 'high', boxed: true, moment: 0.97 },
  'poled-border': { wide: [1, 6, 'high'], medium: [7, 6, 'high'], phone: 'high', moment: 0.5 },
  lens: { wide: [7, 6, 'high'], medium: [1, 12, 'mid'], phone: 'mid', boxed: true, moment: 0.95 },
  wake: { wide: [1, 12, 'mid'], medium: [1, 12, 'mid'], phone: 'mid', boxed: true, moment: 0.93 },
  'split-and-settle': { wide: [1, 12, 'low'], medium: [1, 12, 'low'], phone: 'strip', moment: 1.25 },
  'weight-by-distance': { wide: [1, 8, 'high'], medium: [1, 12, 'mid'], phone: 'low', moment: 0.6 },
  scramble: { wide: [9, 4, 'high'], medium: [1, 5, 'high'], phone: 'high', moment: 0.3 },
  'words-on-a-path': { wide: [1, 12, 'mid'], medium: [1, 12, 'mid'], phone: 'low', moment: 0.62 },
  typewriter: { wide: [1, 7, 'mid'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.95 },
  'highlight-by-reading': { wide: [8, 5, 'mid'], medium: [6, 7, 'high'], phone: 'mid', moment: 0.8 },
  'morphing-word': { wide: [1, 7, 'mid'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.4 },
  'parting-text': { wide: [8, 5, 'mid'], medium: [1, 12, 'mid'], phone: 'high', moment: 0.7 },
  'label-cursor': { wide: [1, 7, 'high'], medium: [1, 12, 'high'], phone: 'mid', moment: 0.98 },
  'trail-with-mass': { wide: [8, 5, 'high'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.62 },
  'inverting-cursor': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'mid', boxed: true, moment: 0.2 },
  'snap-to-target': { wide: [1, 5, 'mid'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.55 },
  magnifier: { wide: [6, 7, 'mid'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.4 },
  'drag-hint': { wide: [1, 12, 'mid'], medium: [1, 12, 'mid'], phone: 'low', moment: 0.55 },
  'shared-pointers': { wide: [1, 7, 'high'], medium: [1, 12, 'high'], phone: 'mid', moment: 2.6 },
  'carrying-cursor': { wide: [8, 5, 'high'], medium: [3, 8, 'high'], phone: 'high', moment: 0.4 },
  coverflow: { wide: [1, 12, 'mid'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.5 },
  ring: { wide: [1, 7, 'high'], medium: [1, 12, 'high'], phone: 'mid', moment: 0.45 },
  helix: { wide: [8, 5, 'fill', 2], medium: [1, 6, 'full'], phone: 'full', moment: 0.9 },
  stack: { wide: [1, 7, 'high'], medium: [7, 6, 'full'], phone: 'high', moment: 0.2 },
  'depth-of-field': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'mid', boxed: true, moment: 0.1 },
  'peeking-carousel': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.62 },
  'vertical-wheel': { wide: [1, 5, 'high'], medium: [1, 5, 'high'], phone: 'mid', moment: 0.3 },
  'thumbnail-scrubber': { wide: [6, 7, 'high'], medium: [6, 7, 'high'], phone: 'mid', moment: 0.42 },
  'leaning-ticker': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'mid', scrolls: true, moment: 0.3 },
  'crossing-tickers': { wide: [1, 12, 'mid'], medium: [1, 12, 'mid'], phone: 'low', moment: 0.25 },
  'horizontal-passage': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'high', scrolls: true, moment: 0.45 },
  'stacking-sheets': { wide: [1, 5, 'high'], medium: [1, 6, 'high'], phone: 'high', scrolls: true, moment: 0.99 },
  'image-sequence': { wide: [6, 7, 'high'], medium: [7, 6, 'high'], phone: 'high', scrolls: true, moment: 0.5 },
  'speed-dependent-skew': { wide: [1, 7, 'full'], medium: [1, 6, 'full'], phone: 'high', scrolls: true, moment: 0.4 },
  'progress-along-a-path': { wide: [8, 5, 'full'], medium: [7, 6, 'full'], phone: 'full', scrolls: true, moment: 0.35 },
  'handed-on-title': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'high', scrolls: true, moment: 0.25 },
  curtain: { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'mid', boxed: true, moment: 0.3 },
  blinds: { wide: [1, 7, 'high'], medium: [1, 12, 'mid'], phone: 'mid', boxed: true, moment: 0.55 },
  iris: { wide: [8, 5, 'high'], medium: [1, 6, 'high'], phone: 'high', boxed: true, moment: 0.14 },
  'pixel-rows': { wide: [1, 5, 'high'], medium: [7, 6, 'high'], phone: 'high', boxed: true, moment: 0.62 },
  fold: { wide: [6, 7, 'high'], medium: [1, 12, 'mid'], phone: 'mid', boxed: true, moment: 0.62 },
  'push-with-depth': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'high', boxed: true, moment: 0.14 },
  'toast-stack': { wide: [1, 5, 'high'], medium: [1, 6, 'high'], phone: 'high', moment: 0.72 },
  'travelling-tooltip': { wide: [6, 7, 'high'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.42 },
  lightbox: { wide: [1, 7, 'high'], medium: [1, 12, 'high'], phone: 'mid', boxed: true, moment: 0.01 },
  'command-palette': { wide: [8, 5, 'high'], medium: [7, 6, 'high'], phone: 'high', boxed: true, moment: 0.42 },
  'following-popover': { wide: [1, 6, 'high'], medium: [1, 6, 'high'], phone: 'mid', boxed: true, moment: 0.3 },
  'safe-triangle-menu': { wide: [7, 6, 'high'], medium: [7, 6, 'high'], phone: 'high', moment: 0.55 },
  'range-with-histogram': { wide: [1, 7, 'high'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.3 },
  'one-time-code': { wide: [8, 5, 'high'], medium: [1, 6, 'high'], phone: 'high', moment: 0.34 },
  'number-scrubber': { wide: [1, 7, 'high'], medium: [7, 6, 'high'], phone: 'high', moment: 0.2 },
  'date-range': { wide: [8, 5, 'high'], medium: [1, 6, 'high'], phone: 'full', moment: 0.45 },
  'file-drop': { wide: [1, 6, 'high'], medium: [7, 6, 'high'], phone: 'mid', moment: 0.3 },
  'password-strength': { wide: [7, 6, 'high'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.62 },
  'honest-progress': { wide: [1, 7, 'mid'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.32 },
  'filings-loader': { wide: [8, 5, 'high'], medium: [1, 6, 'high'], phone: 'high', moment: 0.5 },
  orbit: { wide: [1, 12, 'high'], medium: [1, 12, 'high'], phone: 'mid', boxed: true, moment: 0.25 },
  'skeleton-to-content': { wide: [1, 7, 'high'], medium: [1, 12, 'high'], phone: 'full', moment: 0.2 },
  'folding-paper': { wide: [8, 5, 'high'], medium: [7, 6, 'high'], phone: 'high', moment: 0.42 },
  'card-with-real-light': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'mid', boxed: true, moment: 0.5 },
  'filtered-grid': { wide: [1, 7, 'full'], medium: [1, 12, 'high'], phone: 'full', boxed: true, moment: 0.5 },
  'swipe-to-act': { wide: [8, 5, 'full'], medium: [3, 8, 'high'], phone: 'high', moment: 0.14 },
  accordion: { wide: [1, 5, 'high'], medium: [1, 6, 'high'], phone: 'high', moment: 0.16 },
  'travelling-tabs': { wide: [6, 7, 'high'], medium: [7, 6, 'high'], phone: 'mid', moment: 0.1 },
  'split-panes': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'mid', boxed: true, moment: 0.28 },
  'tree-that-unfolds': { wide: [1, 7, 'high'], medium: [1, 12, 'high'], phone: 'high', moment: 0.95 },
  'hold-to-confirm': { wide: [1, 5, 'full'], medium: [1, 6, 'high'], phone: 'high', moment: 0.58 },
  'status-button': { wide: [6, 7, 'full'], medium: [7, 6, 'high'], phone: 'high', moment: 0.97 },
  'segmented-control': { wide: [1, 7, 'high'], medium: [1, 12, 'high'], phone: 'mid', moment: 0.25 },
  'split-action': { wide: [8, 5, 'high'], medium: [1, 6, 'mid'], phone: 'mid', moment: 0.3 },
  'like-with-matter': { wide: [1, 5, 'high'], medium: [7, 6, 'mid'], phone: 'mid', moment: 0.42 },
  'copy-with-proof': { wide: [6, 7, 'high'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.4 },
  'tearing-cloth': { wide: [1, 12, 'full'], medium: [1, 12, 'high'], phone: 'high', moment: 0.62 },
  zip: { wide: [1, 5, 'high'], medium: [1, 6, 'high'], phone: 'high', moment: 0.52 },
  'iron-on-patch': { wide: [6, 7, 'high'], medium: [7, 6, 'high'], phone: 'high', moment: 0.45 },
  'pulled-thread': { wide: [1, 12, 'high'], medium: [1, 12, 'mid'], phone: 'mid', moment: 0.12 },
  pocket: { wide: [1, 7, 'full'], medium: [1, 6, 'full'], phone: 'high', moment: 0.42 },
  'buttoned-flap': { wide: [8, 5, 'full'], medium: [7, 6, 'full'], phone: 'full', moment: 0.33 },
  'running-stitch': { wide: [1, 6, 'high'], medium: [1, 6, 'high'], phone: 'high', moment: 0.3 },
  'embroidered-word': { wide: [7, 6, 'high'], medium: [7, 6, 'high'], phone: 'high', moment: 0.5 },
  bell: { wide: [1, 5, 'high'], medium: [1, 6, 'high'], phone: 'high', moment: 0.42 },
  checkbox: { wide: [6, 7, 'high'], medium: [7, 6, 'high'], phone: 'high', moment: 0.5 },
  rating: { wide: [3, 8, 'high'], medium: [2, 10, 'high'], phone: 'mid', moment: 0.3 },
  'marble-machine': { wide: [1, 12, 'full'], medium: [1, 12, 'full'], phone: 'full', moment: 0.45 },
};

export const groupOrder = [
  'Field',
  'Cloth',
  'Text',
  'Cursor',
  'Gallery',
  'Carousel and ticker',
  'Scroll',
  'Page transitions',
  'Layout and lists',
  'Buttons and switches',
  'Overlays',
  'Forms and numbers',
  'Loading and 3D',
];

const usual: Arrangement = { wide: [1, 6, 'mid'], medium: [1, 6, 'mid'], phone: 'mid', moment: 0.6 };

export const arrangementOf = (id: string) => arrangement[id] ?? usual;

export const tallness: Record<'wide' | 'phone', Record<Tall, number>> = {
  wide: { strip: 190, low: 300, mid: 430, high: 560, full: 700, fill: 1210 },
  phone: { strip: 150, low: 240, mid: 360, high: 460, full: 520, fill: 460 },
};

const CONTENT = 1144;
const GUTTER = 24;
const PHONE = 350;

export function sizeOf(id: string, view: 'wide' | 'phone') {
  const { wide, phone } = arrangementOf(id);
  if (view === 'phone') return { width: PHONE, height: tallness.phone[phone] };
  const [, span, tall] = wide;
  return { width: Math.round(((CONTENT + GUTTER) / 12) * span - GUTTER), height: tallness.wide[tall] };
}
