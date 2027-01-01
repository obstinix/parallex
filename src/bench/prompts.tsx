'use client';

import { useId, useState } from 'react';
import type { Meta } from '../../components/meta.ts';
import { changedLines, type Order, projects, tasks, tools, writePrompt } from '@/prompts/build.ts';
import { Choice } from '@/ui/choice.tsx';
import { CopyButton } from '@/ui/copy-button.tsx';
import styles from './prompts.module.css';

type Props = { meta: Meta; react: string; html: string; values: Record<string, string> };

const ANY = { id: '', name: 'Any model' };

export function Prompts({ meta, react, html, values }: Props) {
  const [order, setOrder] = useState<Omit<Order, 'values'>>({
    tool: 'claude-code',
    model: '',
    project: 'react',
    task: 'add',
    change: '',
  });
  const [marks, setMarks] = useState<boolean[]>([]);
  const field = useId();
  const tool = tools.find((each) => each.id === order.tool)!;
  const write = (next: typeof order) => writePrompt(meta, { ...next, values }, { react, html });
  const written = write(order);
  const set = (change: Partial<typeof order>) => {
    const next = { ...order, ...change };
    setMarks(changedLines(written.message, write(next).message));
    setOrder(next);
  };

  return (
    <div className={styles.prompts}>
      <div className={styles.choices}>
        <Choice legend="Tool" options={tools} value={order.tool} onChange={(id) => set({ tool: id, model: '' })} />
        {tool.models.length ? (
          <Choice legend="Model" options={[ANY, ...tool.models]} value={order.model} onChange={(model) => set({ model })} />
        ) : null}
        <Choice legend="Project" options={projects} value={order.project} onChange={(project) => set({ project })} />
        <Choice legend="Task" options={tasks} value={order.task} onChange={(task) => set({ task })} />
        {order.task === 'rebuild' ? (
          <div className={styles.change}>
            <label htmlFor={field}>What should be different</label>
            <input
              id={field}
              type="text"
              value={order.change}
              placeholder="Three positions, with the middle one at rest"
              onChange={(event) => set({ change: event.target.value })}
            />
          </div>
        ) : null}
      </div>

      {written.first ? (
        <Taken title="First, put the file in your project" text={written.first} label="Copy the command" />
      ) : null}
      {written.file ? (
        <Taken title={`Save this as ${written.file.path}`} text={written.file.text} label="Copy the file" long />
      ) : null}

      <div className={styles.head}>
        <h3>{written.first ? 'Then send this' : 'Send this'}</h3>
        <CopyButton wide text={written.message} label="Copy the prompt" />
      </div>
      <pre className={styles.message} tabIndex={0} aria-label="The prompt">
        {written.message.split('\n').map((line, index) => (
          <span key={`${index}-${line}`} data-new={marks[index] || undefined}>
            {line || ' '}
            {'\n'}
          </span>
        ))}
      </pre>
      <p className={styles.source}>
        {order.tool === 'chat' ? (
          'Made to work with no access to your files.'
        ) : (
          <>
            Shaped by <a href={written.page}>the current {tool.models.find((each) => each.id === order.model)?.name ?? tool.name} documentation</a>.
          </>
        )}
      </p>
    </div>
  );
}

function Taken({ title, text, label, long = false }: { title: string; text: string; label: string; long?: boolean }) {
  return (
    <div className={styles.taken}>
      <div className={styles.head}>
        <h3>{title}</h3>
        <CopyButton text={text} label={label} />
      </div>
      <pre data-long={long || undefined} tabIndex={0} aria-label={title}>{text}</pre>
    </div>
  );
}
