const TIRED = 21;
const RESTED = 18;
const PROOF = 900;
export const STILL = 160;
const SEATS = { fast: 3, slow: 1 };

let mean = 8;
let last = 0;
let tired = false;
let since = 0;
let slow = false;
let rolled = -STILL;
let later: ReturnType<typeof setTimeout> | undefined;
let watching = false;
const playing = new Set<object>();
const waiting = new Map<object, () => void>();

function watch(now: number) {
  if (last && now - last < 400) mean += (now - last - mean) * 0.06;
  tired = slow || mean > (tired ? RESTED : TIRED);
  since = tired ? since || now : 0;
  slow ||= tired && now - since > PROOF;
  last = now;
  requestAnimationFrame(watch);
}

export function watchPace() {
  if (watching) return;
  watching = true;
  requestAnimationFrame(watch);
  addEventListener('scroll', () => (rolled = performance.now()), { passive: true });
}

export const isTired = () => tired;

export const isRushed = () => tired && performance.now() - rolled < STILL;

function seat() {
  if (isRushed()) {
    clearTimeout(later);
    later = setTimeout(seat, STILL);
    return;
  }
  for (const [who, begin] of waiting) {
    if (playing.size >= (isTired() ? SEATS.slow : SEATS.fast)) return;
    waiting.delete(who);
    playing.add(who);
    begin();
  }
}

export function askToPlay(who: object, begin: () => void) {
  if (playing.has(who)) return;
  waiting.set(who, begin);
  seat();
}

export function leaveStage(who: object) {
  waiting.delete(who);
  if (playing.delete(who)) seat();
}
