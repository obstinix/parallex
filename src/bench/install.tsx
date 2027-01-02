import Link from 'next/link';
import { CopyButton } from '@/ui/copy-button.tsx';
import styles from './install.module.css';
import type { Piece } from './types.ts';

const registries = (namespace: string) => `{
  "registries": {
    "@tuggernaut": "${namespace}"
  }
}`;

export function Install({ piece, usage, onCopySource }: { piece: Piece; usage: string; onCopySource: () => string }) {
  const { meta, install, namespace, server } = piece;
  return (
    <div className={styles.install}>
      <Step title="One command" text={install} label="Copy the command">
        Puts one file in your components folder. It works in any project that has run <code>npx shadcn@latest init</code>.
      </Step>
      <Step title="Use it" text={usage} label="Copy the example" />
      <div>
        <h3>By hand</h3>
        <p>
          Save the React tab as <code>components/{meta.id}.tsx</code>.{' '}
          {meta.dependencies.length ? `It needs ${meta.dependencies.join(' and ')}.` : 'It needs React 19 and nothing else.'}
        </p>
        <CopyButton wide text={onCopySource} label="Copy the React file" />
        <p className={styles.free}>
          This component is under the <Link href="/license/">MIT License</Link>. Copy it, change it and use it, also in paid work.
        </p>
      </div>
      <Step title="Use the short name" text={registries(namespace)} label="Copy the setting">
        Add this to <code>components.json</code> once. After that <code>npx shadcn@latest add @tuggernaut/{meta.id}</code> is
        enough.
      </Step>
      <Step title="Let your agent read the registry" text={server} label="Copy the command">
        With the short name set, the shadcn MCP server lists and installs from Tuggernaut too.
      </Step>
    </div>
  );
}

type StepProps = { title: string; text: string; label: string; children?: React.ReactNode };

function Step({ title, text, label, children }: StepProps) {
  return (
    <div>
      <h3>{title}</h3>
      {children ? <p>{children}</p> : null}
      <div className={styles.command}>
        <pre tabIndex={0} aria-label={title}>{text}</pre>
        <CopyButton text={text} label={label} />
      </div>
    </div>
  );
}
