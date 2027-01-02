'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './copy-button.module.css';
import { Icon } from './icons.tsx';

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  }
}

type Props = { text: string | (() => string | Promise<string>); label: string; done?: string; wide?: boolean; brief?: boolean };

export function CopyButton({ text, label, done = 'Copied', wide = false, brief = false }: Props) {
  const [state, setState] = useState<'rest' | 'done' | 'failed'>('rest');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const copied = await copyText(typeof text === 'string' ? text : await text());
    setState(copied ? 'done' : 'failed');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('rest'), 1800);
  };
  const said = state === 'done' ? done : state === 'failed' ? 'Select and copy by hand' : label;

  return (
    <button type="button" className={wide ? styles.wide : styles.small} data-state={state} aria-label={wide ? undefined : label} data-brief={brief || undefined} onClick={copy}>
      <span className={styles.icons}>
        <Icon name="copy" />
        <Icon name="done" />
      </span>
      {wide ? <span className={styles.said}>{said}</span> : null}
      <span className="visually-hidden" role="status">{state === 'rest' ? '' : said}</span>
    </button>
  );
}
