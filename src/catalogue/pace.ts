const TIRED = 21;
const RESTED = 18;
const PROOF = 900;
const FAST = 520;
const SPAN = 90;
export const STILL = 160;
const SEATS = { fast: 3, slow: 1 };

let mean = 8;
let last = 0;
let tired = false;
let since = 0;
let slow = false;
let good = 0;
let trust = 4000;
let top = 0;
let when = 0;
let rolled = -STILL;
let later: ReturnType<typeof setTimeout> | undefined;
let watching = false;
const playing = new Set<object>();
const waiting = new Map<object, () => void>();

function watch(now: number) {
  if (last && now - last < 400) mean += (now - last - mean) * 0.06;
  const heavy = mean > (tired ? RESTED : TIRED);
  since = heavy ? since || now : 0;
  good = heavy ? 0 : good || now;
  if (heavy && now - since > PROOF) slow = true;
  else if (slow && good && now - good > trust) {
    slow = false;
    trust *= 2;
  }
  tired = slow || heavy;
  last = now;
  requestAnimationFrame(watch);
}

function roll() {
  const now = performance.now();
  if (now - when < SPAN) return;
  if ((Math.abs(window.scrollY - top) / (now - when)) * 1000 > FAST) rolled = now;
  top = window.scrollY;
  when = now;
}

export function watchPace() {
  if (watching) return;
  watching = true;
  requestAnimationFrame(watch);
  addEventListener('scroll', roll, { passive: true });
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
