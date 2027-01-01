'use client';

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react';
import type { Value } from '@/code/values.ts';
import styles from './code-view.module.css';
import { Hint, type HintFor } from './hint.tsx';
import type { Dial, Form, Listing } from './types.ts';

type Props = {
  form: Form;
  listing: Listing;
  dials: Dial[];
  spring?: { stiffness: string; damping: string };
  changed: Record<number, string>;
  lit: string | null;
  open: boolean;
  onValue: (value: Value, text: string) => void;
  onPart: (part: string | null) => void;
};

const PIXELS_A_STEP = 3;

const places = (text: string) => text.split('.')[1]?.length ?? 0;

function limits(value: Value, dial: Dial | undefined) {
  if (dial) return { step: dial.step, min: dial.min, max: dial.max };
  const size = Number(value.text);
  const step = places(value.text) ? 10 ** -places(value.text) : size >= 200 ? 5 : 1;
  return { step, min: 0, max: Infinity };
}

export function CodeView({ form, listing, dials, spring, changed, lit, open, onValue, onPart }: Props) {
  const root = useRef<HTMLPreElement>(null);
  const grip = useRef<{ value: Value; from: number; start: number } | null>(null);
  const [hint, setHint] = useState<HintFor | null>(null);

  const textOf = (value: Value) => changed[value.index] ?? value.text;
  const dialOf = (value: Value) => dials.find((dial) => dial.index[form] === value.index);
  const numberOf = (prop: string) => {
    const dial = dials.find((each) => each.prop === prop)!;
    return Number(changed[dial.index[form]] ?? dial.standard);
  };

  useEffect(() => {
    for (const element of root.current!.querySelectorAll<HTMLElement>('[data-value]')) {
      const value = listing.values[Number(element.dataset.value)]!;
      const text = changed[value.index] ?? value.text;
      if (element.textContent !== text) element.textContent = text;
      element.ariaValueNow = text;
      element.toggleAttribute('data-changed', text !== value.text);
    }
  }, [changed, listing, open]);

  useEffect(() => {
    root.current!.querySelector('[data-value]')?.setAttribute('tabindex', '0');
  }, [listing, open]);

  useEffect(() => {
    for (const element of root.current!.querySelectorAll<HTMLElement>('[data-part]')) {
      element.toggleAttribute('data-lit', element.dataset.part === lit);
    }
  }, [lit, listing, open]);

  const move = (value: Value, next: number) => {
    const { step, min, max } = limits(value, dialOf(value));
    const snapped = Math.min(max, Math.max(min, Math.round(next / step) * step));
    onValue(value, String(Number(snapped.toFixed(Math.max(places(String(step)), places(value.text))))));
  };

  const explain = (element: HTMLElement | null): HintFor | null => {
    if (!element) return null;
    const box = element.getBoundingClientRect();
    const frame = root.current!.parentElement!.getBoundingClientRect();
    const at = { x: box.left - frame.left + box.width / 2, y: box.top - frame.top };
    if (element.dataset.colour) return { ...at, kind: 'colour', colour: element.dataset.colour };
    if (element.dataset.curve) return { ...at, kind: 'curve', curve: element.dataset.curve };
    const value = listing.values[Number(element.dataset.value)];
    const dial = value && dialOf(value);
    if (spring && dial && (dial.prop === spring.stiffness || dial.prop === spring.damping)) return { ...at, kind: 'spring' };
    return null;
  };

  const valueAt = (target: EventTarget | null) => {
    const element = (target as Element | null)?.closest<HTMLElement>('[data-value]');
    return element ? { element, value: listing.values[Number(element.dataset.value)]! } : null;
  };

  const grab = (event: PointerEvent<HTMLPreElement>) => {
    const found = valueAt(event.target);
    if (!found || event.button !== 0) return;
    event.preventDefault();
    found.element.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.current = { value: found.value, from: event.clientX, start: Number(textOf(found.value)) };
  };

  const drag = (event: PointerEvent<HTMLPreElement>) => {
    if (!grip.current) return;
    const { value, from, start } = grip.current;
    const { step } = limits(value, dialOf(value));
    move(value, start + Math.round((event.clientX - from) / PIXELS_A_STEP) * step);
  };

  const over = (event: PointerEvent<HTMLPreElement>) => {
    if (grip.current) return;
    const target = event.target as Element;
    onPart(target.closest<HTMLElement>('[data-part]')?.dataset.part ?? null);
    setHint(explain(target.closest<HTMLElement>('[data-value], [data-colour], [data-curve]')));
  };

  const press = (event: KeyboardEvent<HTMLPreElement>) => {
    const found = valueAt(event.target);
    if (!found) return;
    const { step } = limits(found.value, dialOf(found.value));
    const now = Number(textOf(found.value));
    const far = event.shiftKey ? 10 : 1;
    const turns: Record<string, number> = { ArrowUp: step * far, ArrowDown: -step * far };
    if (turns[event.key] !== undefined) {
      event.preventDefault();
      move(found.value, now + turns[event.key]!);
      return;
    }
    const side = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!side) return;
    event.preventDefault();
    const all = [...root.current!.querySelectorAll<HTMLElement>('[data-value]')].filter((element) => element.offsetParent);
    const next = all[all.indexOf(found.element) + side];
    if (!next) return;
    found.element.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  };

  return (
    <div className={styles.frame}>
      <pre
        ref={root}
        className={styles.code}
        aria-label={`${form === 'react' ? 'React' : 'HTML'} source. Up and down arrows change a value, left and right move between values.`}
        onPointerDown={grab}
        onPointerMove={drag}
        onPointerUp={() => {
          grip.current = null;
        }}
        onPointerCancel={() => {
          grip.current = null;
        }}
        onPointerOver={over}
        onPointerLeave={() => {
          onPart(null);
          setHint(null);
        }}
        onFocus={(event) => setHint(explain(valueAt(event.target)?.element ?? null))}
        onBlur={() => setHint(null)}
        onKeyDown={press}
        dangerouslySetInnerHTML={{ __html: `<span>${listing.code}</span><span${open ? '' : ' hidden'}>${listing.rest}</span>` }}
      />
      {hint ? <Hint hint={hint} stiffness={spring ? numberOf(spring.stiffness) : 0} damping={spring ? numberOf(spring.damping) : 0} /> : null}
    </div>
  );
}
