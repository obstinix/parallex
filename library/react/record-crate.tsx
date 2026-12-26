import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

export interface Sleeve { title: string; by: string; art: ReactNode }
interface Props { sleeves: Sleeve[]; lean?: number; space?: number; size?: number; label?: string; onChange?: (index: number) => void; style?: CSSProperties }

/** Lets people flick through a box of sleeves with a thumb, a mouse or the arrow keys. `art` fills a square. */
export default function RecordCrate({ sleeves, lean = 14, space = 46, size = 320, label = 'Records', onChange, style }: Props) {
  const end = sleeves.length - 1, first = Math.min(2, end), items = useRef<(HTMLDivElement | null)[]>([]), [now, setNow] = useState(first);
  const s = useRef({ at: first, speed: 0, goal: first, frame: 0, last: 0, held: null as null | { id: number; x: number; y: number; from: number; t: number; moved: number } }).current;
  const tell = useRef(onChange); tell.current = onChange;

  const draw = () => {
    items.current.forEach((el, i) => {
      if (!el) return;
      const d = i - s.at, past = Math.max(0, Math.min(1, -d)), fall = past * past * (3 - 2 * past), ahead = Math.max(0, d);
      el.style.transform = `translate3d(0,${(-ahead * space * 0.34 + fall * 26).toFixed(2)}px,${(-ahead * space * 1.5 + fall * 70).toFixed(2)}px) rotateX(${(d >= 0 ? lean * Math.min(1, d) - 2 : -fall * 104).toFixed(2)}deg)`;
      el.style.filter = `brightness(${(1 - Math.min(0.5, ahead * 0.09)).toFixed(3)})`;
      el.style.visibility = d < -1.2 || d > 8 ? 'hidden' : 'visible';
      el.style.zIndex = String(d < 0 ? 20 + i : 10 - i);
    });
    setNow(Math.max(0, Math.min(end, Math.round(s.at))));
  };
  const step = (t: number) => {
    const dt = Math.min(0.032, (t - s.last) / 1000);
    s.last = t;
    if (!s.held) { s.speed += ((s.goal - s.at) * 120 - s.speed * 17) * dt; s.at += s.speed * dt; }
    draw();
    s.frame = s.held || Math.abs(s.speed) + Math.abs(s.goal - s.at) > 0.002 ? requestAnimationFrame(step) : 0;
  };
  const wake = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches && !s.held) { s.at = s.goal; draw(); return; }
    if (!s.frame) { s.last = performance.now(); s.frame = requestAnimationFrame(step); }
  };
  const go = (n: number) => { s.goal = Math.max(0, Math.min(end, n)); wake(); };
  useEffect(() => { draw(); return () => { cancelAnimationFrame(s.frame); s.frame = 0; }; }, [lean, space, size, end]);
  useEffect(() => { tell.current?.(now); }, [now]);

  const down = (e: PointerEvent<HTMLDivElement>) => { if (s.held) return; s.held = { id: e.pointerId, x: e.clientX, y: e.clientY, from: s.at, t: e.timeStamp, moved: 0 }; s.speed = 0; e.currentTarget.setPointerCapture(e.pointerId); wake(); };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const h = s.held;
    if (e.pointerId !== h?.id) return;
    const d = (e.clientX - h.x + (e.pointerType === 'mouse' ? e.clientY - h.y : 0)) / 74, to = h.from + d, over = to < 0 ? to : to > end ? to - end : 0, next = to - over * 0.72;
    s.speed = s.speed * 0.6 + ((next - s.at) / Math.max(1, e.timeStamp - h.t)) * 400;
    h.t = e.timeStamp; h.moved = Math.max(h.moved, Math.abs(d)); s.at = next;
  };
  const up = (e: PointerEvent<HTMLDivElement>) => { const h = s.held; if (e.pointerId !== h?.id) return; s.held = null; const n = Math.round(s.at); go(h.moved < 0.06 ? (n + 1 > end ? 0 : n + 1) : Math.round(s.at + s.speed * 0.22)); };
  const key = (e: KeyboardEvent) => { const n = ({ ArrowUp: s.goal + 1, ArrowRight: s.goal + 1, ArrowDown: s.goal - 1, ArrowLeft: s.goal - 1, Home: 0, End: end } as Record<string, number>)[e.key]; if (n !== undefined) { e.preventDefault(); go(n); } };

  return (
    <div style={{ width: 'min(560px, 92vw)', textAlign: 'center', userSelect: 'none', ...style }}>
      <div tabIndex={0} role="slider" aria-label={label} aria-valuemin={1} aria-valuemax={end + 1} aria-valuenow={now + 1} aria-valuetext={`${sleeves[now]?.title} by ${sleeves[now]?.by}`}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
        style={{ position: 'relative', height: size * 1.62, perspective: 1100, perspectiveOrigin: '50% -12%', cursor: 'grab', touchAction: 'pan-y', overflow: 'clip', overflowClipMargin: 40 }}>
        {sleeves.map((x, i) => <div key={x.title} ref={(el) => { items.current[i] = el; }} style={{ position: 'absolute', left: '50%', bottom: '9%', width: size, height: size, marginLeft: -size / 2, transformOrigin: '50% 100%', willChange: 'transform' }}>{x.art}</div>)}
      </div>
      <p style={{ margin: '14px 0 0', font: '700 24px/1.1 var(--display, system-ui)' }}>{sleeves[now]?.title}</p>
      <small style={{ display: 'block', marginTop: 5, fontSize: 15 }}>{sleeves[now]?.by}</small>
    </div>
  );
}
