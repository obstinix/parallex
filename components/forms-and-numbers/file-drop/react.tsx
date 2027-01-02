'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

export function FileDrop({
  label,
  hint = 'or choose them',
  accept,
  onFiles,
  onOpen,
  children,
  lift = 150,
  stiffness = 170,
  damping = 15,
  gravity = 2600,
}: FileDropProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ lift, stiffness, damping, gravity });
  const calls = useRef({ onFiles, onOpen });
  const box = useRef<ReturnType<typeof createBox>>(null);
  const [files, setFiles] = useState<Dropped[]>([]);

  useEffect(() => {
    live.current = { lift, stiffness, damping, gravity };
    calls.current = { onFiles, onOpen };
  });

  useEffect(() => {
    const made = createBox(root.current!, () => live.current, {
      take: (added) => setFiles((before) => [...before, ...added]),
      open: (share) => calls.current.onOpen?.(share),
    });
    box.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => calls.current.onFiles(files.map(({ file }) => file)), [files]);

  return (
    <div ref={root} className="drop">
      <style href="file-drop" precedence="component">{css}</style>
      <div className="drop-zone">
        {children}
        <div className="drop-flight" aria-hidden="true" />
        <label className="drop-label">
          <input type="file" multiple accept={accept} />
          <b>{label}</b> <span>{hint}</span>
        </label>
      </div>
      <ul className="drop-list" aria-label="Files" aria-live="polite">
        {files.map(({ id, file }) => (
          <li key={id}>
            <span>{file.name}</span>
            <small>{sizeOf(file.size)}</small>
            <button type="button" aria-label={`Take out ${file.name}`} onClick={() => setFiles(files.filter((each) => each.id !== id))}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Dropped = { id: string; file: File };

export type FileDropProps = {
  label: string;
  hint?: string;
  accept?: string;
  onFiles: (files: File[]) => void;
  onOpen?: (share: number) => void;
  children?: ReactNode;
  lift?: number;
  stiffness?: number;
  damping?: number;
  gravity?: number;
};

type Settings = { lift: number; stiffness: number; damping: number; gravity: number };
type Calls = { take: (files: Dropped[]) => void; open: (share: number) => void };
type Paper = { element: HTMLElement; x: number; y: number; vx: number; vy: number; turn: number; spin: number; wait: number };

const sizeOf = (bytes: number) => (bytes < 1000 ? `${bytes} B` : bytes < 1e6 ? `${Math.round(bytes / 1000)} KB` : `${(bytes / 1e6).toFixed(1)} MB`);

function createBox(root: HTMLElement, read: () => Settings, calls: Calls) {
  const zone = root.querySelector<HTMLElement>('.drop-zone')!;
  const flight = root.querySelector<HTMLElement>('.drop-flight')!;
  const input = root.querySelector('input')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const lid = { at: 0, speed: 0, goal: 0 };
  let papers: Paper[] = [];
  let depth = 0;
  let near = false;
  let count = 0;
  let frame = 0;
  let last = 0;

  function show() {
    zone.style.setProperty('--open', lid.at.toFixed(4));
    zone.style.setProperty('--lift', `${(Math.max(0, lid.at) * read().lift).toFixed(1)}px`);
    calls.open(lid.at);
    for (const { element, x, y, turn } of papers) element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(1)}deg)`;
  }

  function tick(now: number) {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 0.032));
    last = now;
    const { stiffness, damping, gravity } = read();
    lid.goal = depth || papers.length ? 1 : near ? 0.3 : 0;
    lid.speed += ((lid.goal - lid.at) * stiffness - lid.speed * damping) * seconds;
    lid.at += lid.speed * seconds;
    if (lid.at < 0) Object.assign(lid, { at: 0, speed: -lid.speed * 0.3 });
    const still = calm.matches || (Math.abs(lid.goal - lid.at) < 0.002 && Math.abs(lid.speed) < 0.03);
    if (still) Object.assign(lid, { at: lid.goal, speed: 0 });
    const floor = zone.clientHeight * 0.66;
    const middle = zone.clientWidth / 2;
    for (const paper of papers) {
      if (paper.wait > 0) {
        paper.wait -= seconds;
        continue;
      }
      paper.element.style.visibility = 'visible';
      paper.vy += gravity * seconds;
      paper.vx += (middle - paper.x) * 26 * seconds - paper.vx * 5 * seconds;
      paper.x += paper.vx * seconds;
      paper.y += paper.vy * seconds;
      paper.turn += paper.spin * seconds;
    }
    for (const paper of papers.filter(({ y, wait }) => wait <= 0 && y > floor)) paper.element.remove();
    papers = papers.filter(({ element }) => element.isConnected);
    show();
    frame = still && !papers.length && lid.goal === (depth ? 1 : near ? 0.3 : 0) ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function take(list: FileList | File[], x?: number, y?: number) {
    const accept = input.accept.split(',').map((each) => each.trim().toLowerCase()).filter(Boolean);
    const fits = (file: File) => !accept.length || accept.some((each) => (each.startsWith('.') ? file.name.toLowerCase().endsWith(each) : each.endsWith('*') ? file.type.startsWith(each.slice(0, -1)) : file.type === each));
    const files = [...list].filter(fits).map((file) => ({ id: `${Date.now()}-${count++}`, file }));
    if (!files.length) return;
    calls.take(files);
    if (calm.matches) return;
    const box = zone.getBoundingClientRect();
    files.slice(0, 8).forEach(({ file }, index) => {
      const element = Object.assign(document.createElement('i'), { textContent: file.name });
      const side = index % 2 ? 1 : -1;
      element.style.visibility = 'hidden';
      flight.append(element);
      papers.push({ element, x: x === undefined ? box.width / 2 + side * 40 : x - box.left, y: y === undefined ? -130 : y - box.top, vx: side * 90, vy: -520, turn: side * 8, spin: side * 46, wait: 0.12 + index * 0.13 });
    });
    wake();
  }

  const carries = (event: DragEvent) => event.dataTransfer?.types.includes('Files');
  zone.addEventListener('dragenter', (event) => {
    if (!carries(event)) return;
    event.preventDefault();
    depth++;
    root.toggleAttribute('data-over', true);
    wake();
  }, { signal: quit.signal });
  zone.addEventListener('dragover', (event) => carries(event) && event.preventDefault(), { signal: quit.signal });
  zone.addEventListener('dragleave', () => {
    depth = Math.max(0, depth - 1);
    root.toggleAttribute('data-over', depth > 0);
    wake();
  }, { signal: quit.signal });
  zone.addEventListener('drop', (event) => {
    if (!carries(event)) return;
    event.preventDefault();
    depth = 0;
    root.toggleAttribute('data-over', false);
    take(event.dataTransfer!.files, event.clientX, event.clientY);
  }, { signal: quit.signal });
  zone.addEventListener('pointerenter', (event) => {
    near = event.pointerType === 'mouse';
    wake();
  }, { signal: quit.signal });
  zone.addEventListener('pointerleave', () => {
    near = false;
    wake();
  }, { signal: quit.signal });
  input.addEventListener('focus', () => {
    near = input.matches(':focus-visible');
    wake();
  }, { signal: quit.signal });
  input.addEventListener('blur', () => {
    near = false;
    wake();
  }, { signal: quit.signal });
  input.addEventListener('change', () => {
    take(input.files!);
    input.value = '';
  }, { signal: quit.signal });
  show();

  return {
    stop() {
      cancelAnimationFrame(frame);
      quit.abort();
      flight.replaceChildren();
    },
  };
}

const css = `
.drop {
  width: 100%;
}
.drop-zone {
  position: relative;
}
.drop-flight {
  position: absolute;
  z-index: 4;
  inset: -240px 0 0;
  overflow: clip;
  pointer-events: none;
}
.drop-flight i {
  position: absolute;
  top: 240px;
  left: -52px;
  box-sizing: border-box;
  width: 104px;
  height: 126px;
  padding: 12px 11px;
  overflow: hidden;
  background: linear-gradient(var(--slate, #4c545e) 0 0) 11px 62px / 60% 4px no-repeat, linear-gradient(var(--slate, #4c545e) 0 0) 11px 76px / 74% 4px no-repeat, linear-gradient(var(--slate, #4c545e) 0 0) 11px 90px / 46% 4px no-repeat, #fff;
  color: #14171c;
  font-size: 13px;
  font-style: normal;
  font-weight: 600;
  line-height: 1.15;
  overflow-wrap: anywhere;
}
.drop-label {
  position: relative;
  z-index: 5;
  display: block;
  cursor: pointer;
}
.drop-label input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}
.drop-label:has(:focus-visible) {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: 3px;
}
.drop-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.drop-list li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-left: 4px;
  font-size: 17px;
}
.drop-list span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.drop-list small {
  color: var(--slate, #4c545e);
  font-size: 15px;
  font-variant-numeric: tabular-nums;
}
.drop-list button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  background: none;
  color: inherit;
  cursor: pointer;
}
.drop-list button:focus-visible {
  outline: 2px solid var(--ring, #1d4e9e);
  outline-offset: -4px;
}
.drop-list svg {
  width: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linecap: round;
}
`;
