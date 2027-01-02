'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';

export function SkeletonToContent({
  ready,
  typical,
  children,
  stagger = 0.06,
  knob = 0.62,
  stiffness = 150,
  damping = 20,
}: SkeletonToContentProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ stagger, knob, stiffness, damping });
  const bones = useRef<ReturnType<typeof createBones>>(null);

  useEffect(() => {
    live.current = { stagger, knob, stiffness, damping };
    bones.current?.wake();
  });

  useEffect(() => {
    const made = createBones(root.current!, () => live.current);
    bones.current = made;
    return () => made.stop();
  }, []);

  useLayoutEffect(() => bones.current?.set(ready), [ready]);

  return (
    <div ref={root} className="bones" aria-busy={!ready}>
      <style href="skeleton-to-content" precedence="component">{css}</style>
      <div className="bones-body" data-body={ready ? 'real' : 'typical'} aria-hidden={!ready} inert={!ready}>{ready ? children : typical}</div>
      <svg className="bones-drawn" aria-hidden="true">
        <path />
      </svg>
    </div>
  );
}

export type SkeletonToContentProps = {
  ready: boolean;
  typical: ReactNode;
  children: ReactNode;
  stagger?: number;
  knob?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { stagger: number; knob: number; stiffness: number; damping: number };
type Box = { x: number; y: number; w: number; h: number; plain: boolean };
type Bone = Box & { to: Box; vx: number; vy: number; vw: number; vh: number; flesh: number; wait: number };

function createBones(root: HTMLElement, read: () => Settings) {
  const body = root.querySelector<HTMLElement>('.bones-body')!;
  const drawn = root.querySelector<SVGPathElement>('.bones-drawn path')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const tall = { at: 0, speed: 0, goal: 0 };
  let bones: Bone[] = [];
  let ready = false;
  let first = true;
  let frame = 0;
  let last = 0;

  function measure(): Box[] {
    const origin = root.getBoundingClientRect();
    const found: Box[] = [];
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (node) =>
      node instanceof Element && node.hasAttribute('data-bone') ? NodeFilter.FILTER_ACCEPT : node instanceof Element && node.closest('[data-bone]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    );
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node instanceof Element) {
        if (!node.hasAttribute('data-bone')) continue;
        const box = node.getBoundingClientRect();
        found.push({ x: box.left - origin.left, y: box.top - origin.top, w: box.width, h: box.height, plain: true });
        continue;
      }
      if (!node.textContent!.trim() || node.parentElement!.closest('[data-bone]')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const box of range.getClientRects()) {
        const line = { x: box.left - origin.left, y: box.top - origin.top, w: box.width, h: box.height, plain: false };
        const same = found.find((each) => !each.plain && Math.abs(each.y - line.y) < line.h * 0.5 && Math.abs(each.x + each.w - line.x) < 14);
        if (same) same.w = Math.max(same.w, line.x + line.w - same.x);
        else found.push(line);
      }
    }
    return found;
  }

  function shape({ x, y, w, h, plain, flesh }: Bone) {
    const left = 1 - flesh;
    if (left <= 0.01 || w < 1) return '';
    if (plain) {
      const [cx, cy, width, height] = [x + w / 2, y + h / 2, w * left, h * left];
      const round = Math.min(26, height / 2);
      const [x1, y1, x2, y2] = [cx - width / 2, cy - height / 2, cx + width / 2, cy + height / 2];
      return `M${x1 + round} ${y1}H${x2 - round}Q${x2} ${y1} ${x2} ${y1 + round}V${y2 - round}Q${x2} ${y2} ${x2 - round} ${y2}H${x1 + round}Q${x1} ${y2} ${x1} ${y2 - round}V${y1 + round}Q${x1} ${y1} ${x1 + round} ${y1}Z`;
    }
    const thick = Math.min(h * 0.46, 30) * (0.35 + left * 0.65);
    const r = thick * read().knob;
    const start = x + w * flesh;
    const [x1, x2, cy] = [start + r, Math.max(start + r * 2, x + w - r), y + h / 2];
    const ball = (bx: number, by: number) => `M${(bx - r).toFixed(1)} ${by.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${(r * 2).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${(-r * 2).toFixed(1)} 0Z`;
    const up = r * 0.72;
    return `M${x1.toFixed(1)} ${(cy - thick * 0.36).toFixed(1)}H${x2.toFixed(1)}V${(cy + thick * 0.36).toFixed(1)}H${x1.toFixed(1)}Z${ball(x1, cy - up)}${ball(x1, cy + up)}${ball(x2, cy - up)}${ball(x2, cy + up)}`;
  }

  function show(moving: boolean) {
    drawn.setAttribute('d', bones.map(shape).join(''));
    const bare = bones.length ? bones.reduce((sum, { flesh }) => sum + flesh, 0) / bones.length : 1;
    body.style.opacity = ready ? Math.min(1, Math.max(0, bare * 1.5 - 0.3)).toFixed(3) : '0';
    root.style.height = moving ? `${tall.at.toFixed(1)}px` : '';
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    const pull = (at: number, speed: number, goal: number) => {
      const next = speed + ((goal - at) * stiffness - speed * damping) * seconds;
      const place = at + next * seconds;
      if (Math.abs(goal - place) < 0.2 && Math.abs(next) < 4) return [goal, 0] as const;
      busy = true;
      return [place, next] as const;
    };
    for (const bone of bones) {
      [bone.x, bone.vx] = pull(bone.x, bone.vx, bone.to.x);
      [bone.y, bone.vy] = pull(bone.y, bone.vy, bone.to.y);
      [bone.w, bone.vw] = pull(bone.w, bone.vw, bone.to.w);
      [bone.h, bone.vh] = pull(bone.h, bone.vh, bone.to.h);
      if (!ready) bone.flesh = Math.max(0, bone.flesh - seconds * 5);
      else if (bone.wait > 0) bone.wait -= seconds;
      else bone.flesh = Math.min(1, bone.flesh + seconds * 2.6);
      if (bone.flesh !== (ready ? 1 : 0)) busy = true;
    }
    [tall.at, tall.speed] = pull(tall.at, tall.speed, tall.goal);
    show(busy);
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function lay() {
    const before = root.offsetHeight;
    root.style.height = '';
    const boxes = measure();
    const { stagger } = read();
    const old = bones;
    bones = boxes.map((box, index) => {
      const from = old.filter(({ plain }) => plain === box.plain)[boxes.slice(0, index).filter(({ plain }) => plain === box.plain).length];
      const start = from ?? { ...box, w: box.plain ? box.w : 0, flesh: ready ? 0 : 1 };
      return { ...start, plain: box.plain, to: box, vx: 0, vy: 0, vw: 0, vh: 0, flesh: from ? from.flesh : ready && !first ? 0 : 1, wait: ready ? 0.22 + index * stagger : 0 };
    });
    Object.assign(tall, { at: first ? root.offsetHeight : before, speed: 0, goal: root.offsetHeight });
    if (calm.matches || first) {
      for (const bone of bones) Object.assign(bone, bone.to, { flesh: ready ? 1 : 0 });
      tall.at = tall.goal;
      first = false;
      return show(false);
    }
    show(true);
    wake();
  }

  const resized = new ResizeObserver(() => {
    if (frame) return;
    first = true;
    lay();
  });
  ready = body.dataset.body === 'real';
  lay();
  document.fonts.ready.then(() => {
    if (frame) return;
    first = true;
    lay();
  });
  resized.observe(body);

  return {
    wake,
    set(next: boolean) {
      if (next === ready) return;
      ready = next;
      lay();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
    },
  };
}

const css = `
.bones {
  position: relative;
  width: 100%;
}
.bones-drawn {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.bones-drawn path {
  fill: var(--bone, color-mix(in srgb, var(--slate, #4c545e) 34%, var(--background, #dde1e5)));
}
`;
