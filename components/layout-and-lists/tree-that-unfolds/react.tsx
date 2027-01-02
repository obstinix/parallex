'use client';

import { useEffect, useId, useRef, useState } from 'react';

export function TreeThatUnfolds({
  label,
  roots,
  open = [],
  indent = 34,
  row = 44,
  stiffness = 130,
  damping = 19,
}: TreeThatUnfoldsProps) {
  const root = useRef<HTMLUListElement>(null);
  const live = useRef({ indent, row, stiffness, damping });
  const grower = useRef<ReturnType<typeof createTree>>(null);
  const own = useId();
  const idOf = (name: string) => `${own}-${name.replace(/\W+/g, '-')}`;
  const [wide, setWide] = useState(() => new Set(open));

  useEffect(() => {
    live.current = { indent, row, stiffness, damping };
    grower.current?.wake();
  });

  useEffect(() => {
    const made = createTree(root.current!, () => live.current, (name, spread) =>
      setWide((before) => {
        const next = new Set(before);
        if (spread) next.add(name);
        else next.delete(name);
        return next;
      }),
    );
    grower.current = made;
    return () => made.stop();
  }, []);

  const branch = (node: TreeNode, level: number, place: number, size: number) => (
    <li key={node.name} className="tree-node" role="none">
      <div
        className="tree-label"
        role="treeitem"
        data-name={node.name}
        aria-level={level}
        aria-posinset={place + 1}
        aria-setsize={size}
        aria-owns={node.children ? idOf(node.name) : undefined}
        aria-expanded={node.children ? wide.has(node.name) : undefined}
        aria-selected={false}
        tabIndex={level === 1 && place === 0 ? 0 : -1}
      >
        {node.name}
      </div>
      {node.children && (
        <div className="tree-room">
          <svg className="tree-lines" aria-hidden="true">
            {node.children.map((child) => (
              <path key={child.name} pathLength={1} />
            ))}
          </svg>
          <ul role="group" id={idOf(node.name)}>{node.children.map((child, index) => branch(child, level + 1, index, node.children!.length))}</ul>
        </div>
      )}
    </li>
  );

  return (
    <ul ref={root} className="tree" role="tree" aria-label={label}>
      <style href="tree-that-unfolds" precedence="component">{css}</style>
      {roots.map((node, index) => branch(node, 1, index, roots.length))}
    </ul>
  );
}

export type TreeNode = { name: string; children?: TreeNode[] };

export type TreeThatUnfoldsProps = {
  label: string;
  roots: TreeNode[];
  open?: string[];
  indent?: number;
  row?: number;
  stiffness?: number;
  damping?: number;
};

type Settings = { indent: number; row: number; stiffness: number; damping: number };
type Limb = { node: HTMLElement; room: HTMLElement; list: HTMLElement; children: HTMLElement[]; lines: SVGPathElement[]; at: number; speed: number; depth: number };

function createTree(root: HTMLElement, read: () => Settings, told: (name: string, spread: boolean) => void) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const limbs: Limb[] = [...root.querySelectorAll<HTMLElement>('.tree-room')].map((room) => {
    const list = room.querySelector<HTMLElement>('[role="group"]')!;
    const node = room.previousElementSibling as HTMLElement;
    return { node, room, list, children: [...list.children] as HTMLElement[], lines: [...room.querySelectorAll<SVGPathElement>(':scope > .tree-lines path')], at: node.ariaExpanded === 'true' ? 1 : 0, speed: 0, depth: Number(node.ariaLevel) };
  });
  const deepFirst = [...limbs].sort((a, b) => b.depth - a.depth);
  let typed = '';
  let forget: ReturnType<typeof setTimeout>;
  let frame = 0;
  let last = 0;

  const spread = (node: HTMLElement) => node.ariaExpanded === 'true';
  const above = (node: HTMLElement) => (node.closest('.tree-room')?.previousElementSibling ?? null) as HTMLElement | null;
  const open = (node: HTMLElement): boolean => {
    const from = above(node);
    return !from || (spread(from) && open(from));
  };
  const items = () => [...root.querySelectorAll<HTMLElement>('.tree-label')].filter(open);

  function show() {
    const { indent, row } = read();
    root.style.setProperty('--row', `${row}px`);
    root.style.setProperty('--indent', `${indent}px`);
    const tall = new Map<HTMLElement, number>();
    const heightOf = (child: HTMLElement) => tall.get(child.firstElementChild as HTMLElement) ?? row;
    for (const { node, room, list, children, lines, at } of deepFirst) {
      const grown = Math.max(0, at);
      let y = 0;
      const count = children.length;
      children.forEach((child, index) => {
        const middle = y + row / 2;
        const late = Math.min(1, Math.max(0, grown * (1 + count * 0.16) - index * 0.16));
        const reach = Math.min(1, late * 1.7);
        const pop = Math.min(1, Math.max(0, late * 1.9 - 0.7));
        const bend = Math.min(18, indent * 0.6);
        lines[index]!.setAttribute('d', `M${(indent * 0.42).toFixed(1)} 0V${Math.max(0, middle - bend).toFixed(1)}Q${(indent * 0.42).toFixed(1)} ${middle.toFixed(1)} ${(indent * 0.42 + bend).toFixed(1)} ${middle.toFixed(1)}H${(indent + 2).toFixed(1)}`);
        lines[index]!.style.strokeDashoffset = (1 - reach).toFixed(3);
        const label = child.firstElementChild as HTMLElement;
        label.style.transform = pop < 1 ? `translateX(${((1 - pop) * -16).toFixed(1)}px) scale(${(0.7 + pop * 0.3).toFixed(3)})` : '';
        label.style.opacity = pop < 1 ? pop.toFixed(3) : '';
        y += heightOf(child);
      });
      const height = y * Math.min(1.04, grown);
      room.style.height = `${height.toFixed(1)}px`;
      room.style.visibility = grown < 0.004 && !spread(node) ? 'hidden' : '';
      list.inert = !spread(node);
      tall.set(node, row + height);
    }
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping } = read();
    let busy = false;
    for (const limb of limbs) {
      const goal = spread(limb.node) ? 1 : 0;
      limb.speed += ((goal - limb.at) * stiffness - limb.speed * damping * (goal ? 1 : 1.25)) * seconds;
      limb.at += limb.speed * seconds;
      if (calm.matches || (Math.abs(goal - limb.at) < 0.001 && Math.abs(limb.speed) < 0.01)) Object.assign(limb, { at: goal, speed: 0 });
      else busy = true;
    }
    show();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function turn(node: HTMLElement, to = !spread(node)) {
    if (!node.ariaExpanded || spread(node) === to) return;
    node.ariaExpanded = String(to);
    told(node.dataset.name!, to);
    const limb = limbs.find((each) => each.node === node)!;
    limb.list.inert = !to;
    if (to) limb.room.style.visibility = '';
    else if (node.nextElementSibling!.contains(document.activeElement)) go(node);
    wake();
  }

  function go(node?: HTMLElement) {
    if (!node) return;
    for (const each of root.querySelectorAll<HTMLElement>('.tree-label')) each.tabIndex = each === node ? 0 : -1;
    node.focus({ preventScroll: true });
    node.scrollIntoView({ block: 'nearest' });
  }

  function press(event: KeyboardEvent) {
    const node = (event.target as HTMLElement).closest<HTMLElement>('.tree-label');
    if (!node || event.ctrlKey || event.metaKey || event.altKey) return;
    const all = items();
    const at = all.indexOf(node);
    const moves: Record<string, () => void> = {
      ArrowDown: () => go(all[at + 1]),
      ArrowUp: () => go(all[at - 1]),
      Home: () => go(all[0]),
      End: () => go(all.at(-1)),
      ArrowRight: () => (node.ariaExpanded === 'false' ? turn(node, true) : spread(node) && go(all[at + 1])),
      ArrowLeft: () => (spread(node) ? turn(node, false) : go(above(node) ?? undefined)),
      Enter: () => turn(node),
      ' ': () => turn(node),
      '*': () => [...node.parentElement!.parentElement!.children].forEach((each) => turn(each.firstElementChild as HTMLElement, true)),
    };
    if (moves[event.key]) {
      event.preventDefault();
      moves[event.key]!();
    } else if (event.key.length === 1) {
      typed += event.key.toLowerCase();
      clearTimeout(forget);
      forget = setTimeout(() => (typed = ''), 600);
      const order = typed.length > 1 ? [...all.slice(at), ...all.slice(0, at)] : [...all.slice(at + 1), ...all.slice(0, at + 1)];
      go(order.find((each) => each.dataset.name!.toLowerCase().startsWith(typed)));
    }
  }

  root.addEventListener('keydown', press, { signal: quit.signal });
  root.addEventListener('click', (event) => {
    const node = (event.target as HTMLElement).closest<HTMLElement>('.tree-label');
    if (!node) return;
    go(node);
    turn(node);
  }, { signal: quit.signal });
  show();

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      clearTimeout(forget);
      quit.abort();
    },
  };
}

const css = `
.tree,
.tree ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.tree-label {
  display: flex;
  align-items: center;
  width: max-content;
  max-width: 100%;
  height: var(--row, 44px);
  transform-origin: 0 50%;
  outline: none;
}
.tree-label[aria-expanded] {
  cursor: pointer;
}
.tree-label:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -3px;
  border-radius: 99px;
}
.tree-room {
  position: relative;
  overflow: clip;
  overflow-clip-margin: 4px;
}
.tree-room > ul {
  position: absolute;
  top: 0;
  left: var(--indent, 34px);
  width: calc(100% - var(--indent, 34px));
}
.tree-lines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.tree-lines path {
  fill: none;
  stroke: var(--bronze, #9a4f2b);
  stroke-width: 3;
  stroke-dasharray: 1;
}
.tree-label {
  transition: translate 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (hover: hover) {
  .tree-label:hover {
    translate: 5px 0;
  }
}
.tree-label:active {
  translate: -3px 0;
  transition-duration: 0s;
}
@media (prefers-reduced-motion: reduce) {
  .tree-label {
    transition: none;
  }
}
`;
