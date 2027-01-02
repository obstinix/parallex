'use client';

import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { index } from '../../.generated/index.ts';
import { arrangementOf } from '@/catalogue/arrange.ts';
import { codeOf } from '@/library/code.ts';
import { type Tool, tools } from '@/prompts/build.ts';
import { installAll, type Kept, trayAddress, writeTray } from '@/prompts/tray.ts';
import { Button, ButtonLink } from '@/ui/button.tsx';
import { Choice } from '@/ui/choice.tsx';
import { CopyButton } from '@/ui/copy-button.tsx';
import { Icon } from '@/ui/icons.tsx';
import { idsIn, setTray, takeFromTray, useTray } from './store.ts';
import styles from './tray.module.css';

const never = () => () => {};

export function Tray() {
  const own = useTray();
  const ready = useSyncExternalStore(never, () => true, () => false);
  const [given, setGiven] = useState<string[] | null>(null);
  const [tool, setTool] = useState<Tool>('claude-code');
  const [facts, setFacts] = useState<Record<string, Kept>>({});
  const [sources, setSources] = useState<Record<string, string>>({});

  useEffect(() => {
    const ids = idsIn(new URLSearchParams(location.search).get('take') ?? '');
    setGiven(ids.length ? ids : null);
  }, []);

  const ids = (given ?? own).filter((id) => index.some((entry) => entry.id === id));
  const wanted = ids.join('+');

  useEffect(() => {
    const missing = wanted.split('+').filter((id) => id && !facts[id]);
    if (!missing.length) return;
    void Promise.all(missing.map(async (id) => [id, (await (await fetch(`/tray/${id}.json`)).json()) as Kept] as const)).then((found) =>
      setFacts((now) => ({ ...now, ...Object.fromEntries(found) })),
    );
  }, [wanted, facts]);

  useEffect(() => {
    if (tool !== 'chat') return;
    const missing = wanted.split('+').filter((id) => id && !sources[id]);
    if (!missing.length) return;
    void Promise.all(missing.map(async (id) => [id, await codeOf(id)] as const)).then((found) =>
      setSources((now) => ({ ...now, ...Object.fromEntries(found) })),
    );
  }, [wanted, tool, sources]);

  if (!ready) return null;
  if (!ids.length) {
    return (
      <div className={styles.empty}>
        <p>It is empty. Add pieces from the components page, then take them all at once.</p>
        <ButtonLink href="/components/">Browse components</ButtonLink>
      </div>
    );
  }

  const pieces = ids.map((id) => facts[id]).filter((each) => each !== undefined);
  const complete = pieces.length === ids.length && (tool !== 'chat' || ids.every((id) => sources[id]));
  const prompt = complete ? writeTray(pieces, tool, sources) : '';
  const install = installAll(ids);
  const shared = given !== null && given.join('+') !== own.join('+');
  const remove = (id: string) => {
    if (given) setGiven(given.filter((each) => each !== id));
    else takeFromTray(id);
  };
  const keep = () => {
    setTray(ids);
    setGiven(null);
    history.replaceState(history.state, '', '/tray/');
  };

  return (
    <div className={styles.tray}>
      <div className={styles.pieces}>
        {shared ? (
          <div className={styles.shared}>
            <p>Someone put this tray together and sent you its address. Yours has not changed.</p>
            <Button onClick={keep}>{own.length ? 'Replace my tray with it' : 'Keep it as my tray'}</Button>
          </div>
        ) : null}
        <ul aria-label="In the tray">
          {ids.map((id) => {
            const entry = index.find((each) => each.id === id)!;
            return (
              <li key={id}>
                <span className={styles.still} data-boxed={arrangementOf(id).boxed || undefined} aria-hidden="true">
                  {(['day', 'night'] as const).map((ground) => (
                    <img key={ground} data-only={ground} src={`/stills/${id}.phone.${ground}.webp`} alt="" />
                  ))}
                </span>
                <span className={styles.name}>
                  <Link href={`/components/${id}/`}>{entry.name}</Link>
                  <span>{entry.sentence}</span>
                </span>
                <button type="button" aria-label={`Take ${entry.name} out`} onClick={() => remove(id)}>
                  <Icon name="close" />
                </button>
              </li>
            );
          })}
        </ul>
        <div className={styles.share}>
          <CopyButton wide text={() => trayAddress(ids, location.origin)} label="Copy the address of this tray" done="Copied. Send it to anyone" />
        </div>
      </div>

      <div className={styles.take}>
        <section aria-labelledby="install-all">
          <h2 id="install-all">As code</h2>
          <p>One command puts {['', 'the file', 'both files'][ids.length] ?? `all ${ids.length} files`} into your components folder.</p>
          <div className={styles.command}>
            <code>{install}</code>
            <CopyButton text={install} label="Copy the install command" />
          </div>
        </section>
        <section aria-labelledby="prompt-all">
          <h2 id="prompt-all">As one prompt</h2>
          <p>Run the command first. Then give this to your agent. It says how the pieces fit together.</p>
          <Choice legend="Tool" hideLegend options={tools} value={tool} onChange={setTool} />
          <div className={styles.prompt}>
            <pre tabIndex={0} aria-label="The prompt">{prompt}</pre>
            <CopyButton text={prompt} label="Copy the prompt" />
          </div>
        </section>
      </div>
    </div>
  );
}
