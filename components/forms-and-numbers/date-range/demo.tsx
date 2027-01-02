import { useState } from 'react';
import { DateRange, type Days } from './react.tsx';

const daysIn = ([from, to]: [string | null, string | null]) => (from && to ? Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1 : from ? 1 : 0);
const ladder = (days: number) => `<path d="M0 24h1000M0 84h1000" stroke="currentColor" stroke-width="13"/><path d="${Array.from({ length: days }, (_, index) => `M${(((index + 0.5) / days) * 1000).toFixed(0)} 24v60`).join('')}" stroke="currentColor" stroke-width="11"/>`;
const lending = ([from, to]: [string | null, string | null]) => {
  if (!from) return 'When do you need the ladder?';
  if (!to) return 'And when does it come back?';
  const days = daysIn([from, to]);
  if (days === 1) return 'One day. It is a tall tree, then.';
  if (days > 9) return `${days} days. Are you living on it?`;
  return `${days} days. Piet will count them too.`;
};

const css = `
.lending { box-sizing: border-box; width: min(470px, 100vw); padding: 0 14px; }
.lending > svg { display: block; width: 100%; height: 44px; margin-bottom: 20px; color: var(--bronze); }
.lending p { margin: 14px 0 0; min-height: 1.3em; font-size: 20px; line-height: 1.3; text-align: center; }
`;

export function Demo(props: object) {
  const [value, setValue] = useState<Days>(['2027-05-11', '2027-05-14']);
  return (
    <div className="lending">
      <style>{css}</style>
      <svg viewBox="0 0 1000 108" preserveAspectRatio="none" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ladder(daysIn(value)) }} />
      <DateRange label="Days with the ladder" {...props} month="2027-05" value={value} onChange={setValue} />
      <p role="status">{lending(value)}</p>
    </div>
  );
}
