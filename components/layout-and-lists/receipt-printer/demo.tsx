import { useState } from 'react';
import { type Line, ReceiptPrinter } from './react.tsx';

const css = `
.shop { display: grid; justify-items: center; width: min(420px, 94vw); font-size: 18px; }
.shop p { min-height: 1.5em; margin: 0 0 10px; text-align: center; }
.shop-buy { min-height: 46px; padding: 0 22px; border: 0; border-radius: 8px; background: var(--foreground); color: var(--background); font: inherit; font-weight: 620; cursor: pointer; transition: scale 120ms cubic-bezier(0.23, 1, 0.32, 1); }
@media (hover: hover) { .shop-buy:hover { background: color-mix(in srgb, var(--foreground), var(--background) 16%); } }
.shop-buy:active { scale: 0.97; }
.shop-buy:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
`;

const bought: readonly (readonly string[])[] = [
  ['1 milk', '1.20'],
  ['Total', '1.20'],
  ['You saved', '0.00'],
  ['Coupon: milk', '-1%'],
  ['Coupon: cat food', '-5%'],
  ['You have no cat', ''],
  ['Rate this milk', '1 to 5'],
  ['Rate this receipt', '1 to 5'],
  ['Please recycle', 'this'],
];

const told = (torn: number, lines: number) => {
  if (!lines) return 'One milk. Nothing else.';
  if (!torn) return 'Mind the receipt.';
  return torn < 3 ? 'Would you like a receipt for that?' : 'The milk has gone off.';
};

export function Demo(props: object) {
  const [lines, setLines] = useState<Line[]>([]);
  const [torn, setTorn] = useState(0);
  return (
    <div className="shop">
      <style>{css}</style>
      <ReceiptPrinter label="Receipt" lines={lines} {...props} onTear={() => setTorn((now) => now + 1)} />
      <p role="status">{told(torn, lines.length)}</p>
      <button type="button" className="shop-buy" onClick={() => setLines((now) => [...now, ...bought])}>Buy milk</button>
    </div>
  );
}
