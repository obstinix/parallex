'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';

export function SharedPointers({
  children,
  peers,
  raw = false,
  behind = 1.15,
  lag = 90,
}: SharedPointersProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ raw, behind, lag });
  const room = useRef<ReturnType<typeof createRoom>>(null);

  useEffect(() => {
    live.current = { raw, behind, lag };
    room.current?.wake();
  }, [raw, behind, lag]);

  useEffect(() => {
    const made = createRoom(root.current!, () => live.current);
    room.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => room.current?.hear(peers), [peers]);

  return (
    <div ref={root} className="together">
      <style href="shared-pointers" precedence="component">{css}</style>
      {children}
      {peers.map((peer) => (
        <div key={peer.id} className="together-peer" data-peer={peer.id} style={{ '--tint': peer.colour } as CSSProperties}>
          <svg viewBox="-2 -2 22 26" width="26" height="31" aria-hidden="true">
            <path d="M0 0L18 12.5 10 14 6.5 22Z" />
          </svg>
          <span>{peer.name}</span>
        </div>
      ))}
    </div>
  );
}

export type Peer = { id: string; name: string; colour: string; x: number; y: number };
export type SharedPointersProps = {
  children: ReactNode;
  peers: Peer[];
  raw?: boolean;
  behind?: number;
  lag?: number;
};

type Settings = { raw: boolean; behind: number; lag: number };
type Sample = { x: number; y: number; at: number };
type Known = { samples: Sample[]; every: number; tag: { x: number; y: number; vx: number; vy: number } };

function createRoom(root: HTMLElement, read: () => Settings) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const known = new Map<string, Known>();
  let frame = 0;
  let last = 0;

  function spot(samples: Sample[], at: number) {
    const next = samples.findIndex((sample) => sample.at > at);
    if (next < 0) return samples.at(-1)!;
    if (next === 0) return samples[0]!;
    const [a, b] = [samples[next - 1]!, samples[next]!];
    const [before, after] = [samples[next - 2] ?? a, samples[next + 1] ?? b];
    const long = b.at - a.at;
    const t = (at - a.at) / long;
    const curve = (key: 'x' | 'y') => {
      const from = ((b[key] - before[key]) / Math.max(1, b.at - before.at)) * long;
      const to = ((after[key] - a[key]) / Math.max(1, after.at - a.at)) * long;
      return a[key] + t * (from + t * (3 * (b[key] - a[key]) - 2 * from - to + t * (2 * (a[key] - b[key]) + from + to)));
    };
    return { x: curve('x'), y: curve('y'), at };
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { raw, behind, lag } = read();
    const [width, height] = [root.clientWidth, root.clientHeight];
    let busy = false;
    for (const element of root.querySelectorAll<HTMLElement>('.together-peer')) {
      const peer = known.get(element.dataset.peer!);
      if (!peer) continue;
      const newest = peer.samples.at(-1)!;
      const at = raw || calm.matches ? newest : spot(peer.samples, now - peer.every * behind);
      const [x, y] = [at.x * width, at.y * height];
      const { tag } = peer;
      tag.vx += ((x - tag.x) * (40000 / lag) - tag.vx * 32) * seconds;
      tag.vy += ((y - tag.y) * (40000 / lag) - tag.vy * 32) * seconds;
      tag.x += tag.vx * seconds;
      tag.y += tag.vy * seconds;
      if (raw || calm.matches) Object.assign(tag, { x, y, vx: 0, vy: 0 });
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      element.style.setProperty('--tag', `${(tag.x - x).toFixed(1)}px ${(tag.y - y).toFixed(1)}px`);
      element.toggleAttribute('data-left', x + (element.lastElementChild as HTMLElement).offsetWidth + 20 > width);
      element.style.visibility = 'visible';
      busy ||= now - newest.at < peer.every * behind + 60 || Math.hypot(tag.x - x, tag.y - y) > 0.2 || Math.hypot(tag.vx, tag.vy) > 2;
    }
    frame = busy && !calm.matches ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const resized = new ResizeObserver(() => {
    for (const peer of known.values()) {
      const { x, y } = peer.samples.at(-1)!;
      Object.assign(peer.tag, { x: x * root.clientWidth, y: y * root.clientHeight, vx: 0, vy: 0 });
    }
    wake();
  });
  resized.observe(root);

  return {
    wake,
    hear(peers: Peer[]) {
      const at = performance.now();
      for (const { id, x, y } of peers) {
        const peer = known.get(id);
        if (!peer) {
          known.set(id, { samples: [{ x, y, at }], every: 200, tag: { x: x * root.clientWidth, y: y * root.clientHeight, vx: 0, vy: 0 } });
          continue;
        }
        const before = peer.samples.at(-1)!;
        if (before.x === x && before.y === y) continue;
        const gap = at - before.at;
        if (gap < 1500) peer.every += (gap - peer.every) * 0.25;
        else peer.samples.push({ x: before.x, y: before.y, at: at - peer.every });
        peer.samples.push({ x, y, at });
        peer.samples = peer.samples.slice(-6);
      }
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
    },
  };
}

const css = `
.together {
  position: relative;
  overflow: clip;
}
.together-peer {
  position: absolute;
  top: 0;
  left: 0;
  visibility: hidden;
  pointer-events: none;
}
.together-peer path {
  fill: var(--tint);
  stroke: var(--card, #eef0f2);
  stroke-width: 1.6;
  stroke-linejoin: round;
}
.together-peer svg {
  display: block;
}
.together-peer span {
  position: absolute;
  top: 24px;
  left: 16px;
  padding: 2px 10px 3px;
  border-radius: 3px 12px 12px;
  background: var(--tint);
  color: var(--card, #eef0f2);
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  translate: var(--tag, 0 0);
}
.together-peer[data-left] span {
  right: 4px;
  left: auto;
  border-radius: 12px 3px 12px 12px;
}
`;
