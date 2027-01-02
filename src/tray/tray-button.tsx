'use client';

import { Icon } from '@/ui/icons.tsx';
import { putInTray, takeFromTray, useTray } from './store.ts';
import styles from './tray-button.module.css';

export function TrayButton({ id, name }: { id: string; name: string }) {
  const kept = useTray().includes(id);
  return (
    <button
      type="button"
      className={styles.button}
      data-kept={kept || undefined}
      onClick={() => (kept ? takeFromTray(id) : putInTray(id))}
    >
      <Icon name={kept ? 'done' : 'add'} />
      <span>
        {kept ? 'In the tray' : 'Add to tray'}
        <span className="visually-hidden">{` ${name}`}</span>
      </span>
    </button>
  );
}
