import type { Mark } from '@/stage/runtime.ts';
import styles from './timing.module.css';

const WIDE = 1000;
const HIGH = 88;
const SHORTEST = 400;
const temper = ['var(--straw)', 'var(--bronze)', 'var(--plum)', 'var(--peacock)', 'var(--pale)'];

export function Timing({ marks }: { marks: Mark[] }) {
  if (marks.length < 3) {
    return <p className={styles.empty}>Use the piece. Every mark is one frame of the part that moves.</p>;
  }
  const first = marks[0]!;
  const last = marks.at(-1)!;
  const time = Math.max(SHORTEST, last.time - first.time);
  const reach = (mark: Mark) => Math.hypot(mark.x - first.x, mark.y - first.y);
  const farthest = Math.max(1, ...marks.map(reach));
  const gaps = marks.map((mark, index) => (index ? Math.hypot(mark.x - marks[index - 1]!.x, mark.y - marks[index - 1]!.y) : 0));
  const fastest = Math.max(...gaps, 0.01);

  return (
    <figure className={styles.timing}>
      <svg viewBox={`0 0 ${WIDE} ${HIGH}`} preserveAspectRatio="none" aria-hidden="true">
        {marks.map((mark, index) => {
          const x = ((mark.time - first.time) / time) * (WIDE - 4) + 2;
          const top = HIGH - 2 - (reach(mark) / farthest) * (HIGH - 6);
          return (
            <line
              key={mark.time}
              x1={x}
              x2={x}
              y1={HIGH}
              y2={top}
              stroke={temper[Math.min(temper.length - 1, Math.floor((gaps[index]! / fastest) * temper.length))]}
            />
          );
        })}
      </svg>
      <figcaption>
        {marks.length} frames in {Math.round(last.time - first.time)} ms. Height is distance travelled, colour is speed.
      </figcaption>
    </figure>
  );
}
