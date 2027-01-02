import { Ring } from './react.tsx';

function gull(index: number) {
  const beat = (index / 12) * 2 * Math.PI;
  const elbow = -Math.sin(beat) * 17 - 4;
  const tip = -Math.sin(beat - 0.95) * 30 - 2;
  const bob = Math.sin(beat) * 5;
  const wing = (side: number) => `M0 -3Q${side * 15} ${(elbow * 0.5 - 7).toFixed(1)} ${side * 24} ${elbow.toFixed(1)}Q${side * 37} ${((elbow + tip) / 2 - 5).toFixed(1)} ${side * 46} ${tip.toFixed(1)}Q${side * 36} ${((elbow + tip) / 2 + 3).toFixed(1)} ${side * 24} ${(elbow + 9).toFixed(1)}Q${side * 12} ${(elbow * 0.5 + 5).toFixed(1)} 0 7Z`;
  return `<g transform="translate(50 ${(58 + bob).toFixed(1)})" fill="var(--foreground, #14171c)"><path d="${wing(1)}${wing(-1)}"/><ellipse cy="1" rx="5.5" ry="11"/><path d="M-1.5 11h3l-1.5 5Z" fill="var(--bronze, #9a4f2b)"/></g><path d="M0 104q12 -4 25 0t25 0 25 0 25 0" transform="translate(${(-(index % 2) * 8).toFixed(0)} 0)" fill="none" stroke="var(--slate, #4c545e)" stroke-width="2"/>`;
}

const pictures = Array.from({ length: 12 }, (_, index) => <svg key={index} viewBox="0 0 100 116" aria-hidden="true" dangerouslySetInnerHTML={{ __html: gull(index) }} />);

export const Demo = (props: object) => <Ring label="A drum with twelve pictures of a gull inside. Spun, the gull flies" {...props} pictures={pictures} />;
