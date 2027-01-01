'use client';

import { useCost } from './cost.ts';

export function CostLine() {
  const cost = useCost();
  if (!cost) return <>Use the piece above and it is measured here</>;
  return (
    <>
      {cost.mean.toFixed(1)} ms on average, {cost.worst.toFixed(1)} ms in the slowest frames, over the last {cost.frames}
    </>
  );
}
