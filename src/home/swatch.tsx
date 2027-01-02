'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { type ClothHandle, type ClothState, hem, TearingCloth } from '@library/cloth/tearing-cloth/react.tsx';
import { CodeView } from '@/bench/code-view.tsx';
import type { Value } from '@/code/values.ts';
import { type Excerpt, listingOf } from '@/stand/listing.ts';
import { Outline } from '@/stand/outline.tsx';
import { Button } from '@/ui/button.tsx';
import { useGround } from '@/ui/ground.ts';
import { useNear } from './near.ts';
import styles from './swatch.module.css';

function print(brush: CanvasRenderingContext2D, width: number, height: number) {
  const style = getComputedStyle(document.documentElement);
  hem(brush, width, height, style.getPropertyValue('--topstitch').trim());
  const size = Math.min(width * 0.2, height * 0.24);
  brush.fillStyle = style.getPropertyValue('--lettering').trim();
  brush.font = `680 ${size}px ${getComputedStyle(document.body).fontFamily}`;
  brush.fontStretch = 'condensed';
  brush.letterSpacing = `${-size * 0.045}px`;
  brush.textBaseline = 'alphabetic';
  ['Same file.', 'Try it.'].forEach((line, index) => brush.fillText(line, size * 0.42, height - size * (1.36 - index * 0.92)));
}

export function Swatch({ excerpt }: { excerpt: Excerpt }) {
  const room = useRef<HTMLDivElement>(null);
  const shown = useRef<HTMLDivElement>(null);
  const cloth = useRef<ClothHandle>(null);
  const near = useNear(room, '20% 0px');
  const ground = useGround();
  const [state, setState] = useState<ClothState>('whole');
  const [changed, setChanged] = useState<Record<number, string>>({});
  const [lit, setLit] = useState<string | null>(null);
  const listing = useMemo(() => listingOf(excerpt), [excerpt]);
  const given = Object.fromEntries(Object.entries(changed).flatMap(([index, text]) => (excerpt.props[Number(index)] ? [[excerpt.props[Number(index)], Number(text)]] : [])));
  const write = (value: Value, text: string) => setChanged((now) => ({ ...now, [value.index]: text }));

  return (
    <section className={styles.swatch} aria-labelledby="swatch">
      <div className={styles.say}>
        <h2 id="swatch">That cloth is a component.</h2>
        <p>Drag an underlined number, then pull the cloth again. The opening of this page runs the same file.</p>
      </div>
      <div className={styles.hold}>
        <div ref={room} className={styles.room}>
          <div ref={shown} className={styles.shown}>
            {near ? (
              <TearingCloth key={ground} ref={cloth} {...given} label="Denim, printed: Same file. Try it." draw={print} onState={setState}>
                <p className={styles.behind}>That is all of it.</p>
              </TearingCloth>
            ) : null}
          </div>
          <Outline root={shown} selector={excerpt.parts.find(({ name }) => name === lit)?.selector} />
        </div>
        <Button disabled={state === 'sewing'} onClick={() => (state === 'whole' ? cloth.current?.tear() : cloth.current?.sew())}>
          {state === 'whole' ? 'Tear this one' : 'Sew this one'}
        </Button>
      </div>
      <div className={styles.source}>
        <div className={styles.code}>
          <CodeView form="react" listing={listing} dials={excerpt.dials} changed={changed} lit={lit} open onValue={write} onPart={setLit} />
        </div>
        <div className={styles.more}>
          <Link href={`/components/${excerpt.id}/`}>All {excerpt.lines.toLocaleString('en')} lines of it</Link>
          {Object.keys(changed).length ? <button type="button" onClick={() => setChanged({})}>Reset values</button> : null}
        </div>
      </div>
    </section>
  );
}
