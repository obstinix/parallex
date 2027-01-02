'use client';

import { type CSSProperties, type RefObject, useEffect, useState } from 'react';
import styles from './outline.module.css';

type Box = { left: number; top: number; width: number; height: number; radius: number };

const ROOM = 3;

function read(root: HTMLElement, selector: string): Box[] {
  const frame = root.parentElement!.getBoundingClientRect();
  return [...root.querySelectorAll<HTMLElement>(selector)].map((element) => {
    const box = element.getBoundingClientRect();
    const given = getComputedStyle(element).borderTopLeftRadius;
    const size = Number.parseFloat(given) || 0;
    return {
      left: box.left - frame.left - ROOM,
      top: box.top - frame.top - ROOM,
      width: box.width + ROOM * 2,
      height: box.height + ROOM * 2,
      radius: Math.min(given.endsWith('%') ? (size / 100) * box.width : size, box.height / 2) + ROOM,
    };
  });
}

export function Outline({ root, selector }: { root: RefObject<HTMLElement | null>; selector: string | undefined }) {
  const [boxes, setBoxes] = useState<Box[]>([]);

  useEffect(() => {
    if (!selector) return setBoxes([]);
    let frame = 0;
    let before = '';
    const follow = () => {
      const next = root.current ? read(root.current, selector) : [];
      const now = JSON.stringify(next);
      if (now !== before) setBoxes(next);
      before = now;
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [root, selector]);

  return boxes.map((box, index) => (
    <span
      key={index}
      className={styles.outline}
      aria-hidden="true"
      style={{ left: box.left, top: box.top, width: box.width, height: box.height, '--round': `${box.radius}px` } as CSSProperties}
    />
  ));
}
