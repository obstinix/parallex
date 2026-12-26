import { useEffect, useRef, type CSSProperties } from 'react';

interface Props { lines: string[]; travel?: number; slats?: number; className?: string; style?: CSSProperties }

/** Cuts a headline into strips that travel at their own speeds and line up again when you stop. */
export default function SlatType({ lines, travel = 16, slats = 6, className, style }: Props) {
  const title = useRef<HTMLHeadingElement>(null), strips = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => {
    const el = title.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let x = 1.6, v = 0, goal = 0, last = 0, frame = 0, y = scrollY;
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      v += ((goal - x) * 90 - v * 11) * dt;
      x += v * dt;
      strips.current.forEach((s, i) => {
        if (s) s.style.transform = `translate3d(${(x * (i % 2 ? -1 : 1) * (1 - (i / slats) * 0.75) * travel * 0.01).toFixed(4)}em,0,0)`;
      });
      frame = Math.abs(v) + Math.abs(goal - x) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };
    const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); goal = ((e.clientX - b.left) / b.width - 0.5) * 5; wake(); };
    const leave = () => { goal = 0; wake(); };
    const scroll = () => { v += Math.max(-9, Math.min(9, (scrollY - y) * 0.12)); y = scrollY; wake(); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    addEventListener('scroll', scroll, { passive: true });
    const seen = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { x = 1.6; wake(); } });
    seen.observe(el);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); removeEventListener('scroll', scroll); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [travel, slats]);

  return (
    <h2 ref={title} className={className} aria-label={lines.join(' ')} style={{ width: '100%', margin: 0, overflow: 'hidden', color: 'var(--text, currentColor)', font: '900 clamp(52px,15vw,210px)/.84 var(--display, system-ui)', fontStretch: '140%', letterSpacing: '-.04em', textAlign: 'center', textTransform: 'uppercase', cursor: 'default', ...style }}>
      <span aria-hidden style={{ position: 'relative', display: 'block', padding: '.04em 0' }}>
        {Array.from({ length: slats }, (_, i) => (
          <span key={i} ref={(s) => { strips.current[i] = s; }} style={{ display: 'block', willChange: 'transform', ...(i ? { position: 'absolute', inset: 0, padding: 'inherit' } : {}), clipPath: `inset(${i ? (i / slats) * 100 + 0.35 : -9}% -50% ${i < slats - 1 ? (1 - (i + 1) / slats) * 100 + 0.35 : -9}%)` }}>
            {lines.map((line) => <span key={line} style={{ display: 'block' }}>{line}</span>)}
          </span>
        ))}
      </span>
    </h2>
  );
}
