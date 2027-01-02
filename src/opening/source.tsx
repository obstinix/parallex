'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { CodeView } from '@/bench/code-view.tsx';
import type { Value } from '@/code/values.ts';
import { type Excerpt, listingOf } from './listing.ts';
import type { Given } from './pieces.tsx';
import styles from './source.module.css';

type Props = {
  excerpt: Excerpt;
  name: string;
  changed: Record<number, string>;
  measure: () => Given;
  lit: string | null;
  onPart: (part: string | null) => void;
  onChange: (changed: Record<number, string>) => void;
};

export function Source({ excerpt, name, changed, measure, lit, onPart, onChange }: Props) {
  const listing = useMemo(() => listingOf(excerpt), [excerpt]);
  const [measured, setMeasured] = useState<Record<number, string>>({});

  useEffect(() => {
    const read = () => {
      const found = measure();
      const entries = Object.entries(excerpt.props).flatMap(([index, prop]) => (found[prop] === undefined ? [] : [[index, String(found[prop])]]));
      setMeasured(Object.fromEntries(entries));
    };
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, [excerpt]);

  const write = (value: Value, text: string) => onChange({ ...changed, [value.index]: text });
  const any = Object.keys(changed).length > 0;

  return (
    <section className={styles.source} data-section="As code">
      <div className={styles.words} data-clear="17" data-clear-radius="0">
        <h2>The same thing, as code.</h2>
        <p>Hover a line and the part it makes is outlined. Drag an underlined number, and the {name} follows.</p>
      </div>
      <div className={styles.code} data-clear="6" data-clear-radius="12" data-clear-pile="30">
        <CodeView
          form="react"
          listing={listing}
          dials={excerpt.dials}
          {...(excerpt.spring && { spring: excerpt.spring })}
          changed={{ ...measured, ...changed }}
          lit={lit}
          open
          onValue={write}
          onPart={onPart}
        />
      </div>
      <div className={styles.more} data-clear="14" data-clear-radius="0">
        <Link href={`/components/${excerpt.id}/`}>All {excerpt.lines} lines of it</Link>
        {any ? <button type="button" onClick={() => onChange({})}>Reset values</button> : null}
      </div>
    </section>
  );
}
