import { isRushed, isTired, STILL } from './pace.ts';

type Ticket = { start: () => void; wanted?: boolean };

const PATIENCE = 120;
const AT_ONCE = 2;

const waiting: Ticket[] = [];
const busy = new Set<Ticket>();

function whenIdle(run: () => void) {
  if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: PATIENCE });
  else setTimeout(run, 30);
}

function next() {
  if (busy.size >= (isTired() ? 1 : AT_ONCE) || !waiting.length) return;
  const mine = waiting.shift()!;
  busy.add(mine);
  const go = () => {
    if (busy.has(mine) && !mine.wanted && isRushed()) return void setTimeout(() => whenIdle(go), STILL);
    if (busy.has(mine)) mine.start();
    next();
  };
  whenIdle(go);
}

export function takeTurn(start: () => void, first = false) {
  const ticket: Ticket = { start };
  if (first) waiting.unshift(ticket);
  else waiting.push(ticket);
  next();
  return {
    hurry() {
      ticket.wanted = true;
      const at = waiting.indexOf(ticket);
      if (at > 0) waiting.unshift(...waiting.splice(at, 1));
    },
    leave() {
      const at = waiting.indexOf(ticket);
      if (at >= 0) waiting.splice(at, 1);
      if (busy.delete(ticket)) next();
    },
  };
}
