'use client';

import { useRouter } from 'next/navigation';
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { index } from '../../.generated/index.ts';
import { Preview } from '@/library/preview.tsx';
import { search } from '@/library/search.ts';
import { ButtonLink } from './button.tsx';
import { copyText } from './copy-button.tsx';
import { Icon } from './icons.tsx';
import styles from './search.module.css';

export function Search({ asked }: { asked: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState('');
  const list = useId();
  const input = useRef<HTMLInputElement>(null);
  const found = search(index, query);
  const chosen = found[Math.min(at, found.length - 1)];

  useEffect(() => {
    const element = dialog.current!;
    if (!element.open) element.showModal();
    setOpen(true);
    input.current?.select();
  }, [asked]);

  const copyCode = async () => {
    if (!chosen) return;
    const item = (await (await fetch(`/r/${chosen.id}.json`)).json()) as { files: { content: string }[] };
    setSaid((await copyText(item.files[0]!.content)) ? `Copied the code of ${chosen.name}` : 'Could not copy');
  };

  const press = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const side = event.key === 'ArrowDown' ? 1 : -1;
      setAt((now) => (Math.min(now, found.length - 1) + side + found.length) % Math.max(1, found.length));
    } else if (event.key === 'Enter' && chosen) {
      event.preventDefault();
      dialog.current?.close();
      router.push(`/components/${chosen.id}/`);
    } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'c') {
      const { selectionStart, selectionEnd } = event.currentTarget;
      if (selectionStart !== selectionEnd && query) return;
      event.preventDefault();
      void copyCode();
    }
  };

  return (
    <dialog
      ref={dialog}
      className={styles.search}
      aria-label="Search components"
      onClose={() => {
        setOpen(false);
        setSaid('');
      }}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div className={styles.inside}>
        <div className={styles.ask}>
          <Icon name="search" />
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={list}
            aria-activedescendant={chosen ? `${list}-${chosen.id}` : undefined}
            aria-label="Search by name, behaviour or part"
            placeholder="Name, behaviour or part: “follows the pointer”"
            value={query}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              setQuery(event.target.value);
              setAt(0);
            }}
            onKeyDown={press}
          />
          <button type="button" aria-label="Close search" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </div>

        <div className={styles.results}>
          <ul id={list} role="listbox" aria-label="Components">
            {found.map((entry, position) => (
              <li
                key={entry.id}
                id={`${list}-${entry.id}`}
                role="option"
                aria-selected={entry === chosen}
                onPointerMove={() => setAt(position)}
                onClick={() => {
                  dialog.current?.close();
                  router.push(`/components/${entry.id}/`);
                }}
              >
                <span>{entry.name}</span>
                <span>{entry.why}</span>
              </li>
            ))}
          </ul>
          {found.length ? null : (
            <p className={styles.none}>Nothing moves like “{query}” here yet. Try what it does: drag, scroll, stack, turn.</p>
          )}
          {chosen ? (
            <div className={styles.side}>
              <div className={styles.stage}>{open ? <Preview id={chosen.id} name={chosen.name} /> : null}</div>
              <p>{chosen.sentence}</p>
              <div className={styles.actions} onClick={() => dialog.current?.close()}>
                <ButtonLink look="secondary" href={`/components/${chosen.id}/#prompt`}>
                  Prompts
                </ButtonLink>
                <ButtonLink look="secondary" href={`/components/${chosen.id}/`}>
                  Open
                </ButtonLink>
              </div>
            </div>
          ) : null}
        </div>

        <p className={styles.keys}>
          <span role="status">{said}</span>
          <span>
            <kbd>Enter</kbd> opens
          </span>
          <span>
            <kbd>Ctrl C</kbd> copies the code
          </span>
          <span>
            <kbd>Tab</kbd> goes to its prompts
          </span>
        </p>
      </div>
    </dialog>
  );
}
