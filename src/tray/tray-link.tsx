'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/ui/icons.tsx';
import { useTray } from './store.ts';
import styles from './tray-link.module.css';

export function TrayLink() {
  const tray = useTray();
  const path = usePathname();
  if (!tray.length || path === '/tray/' || path === '/') return null;
  return (
    <Link href="/tray/" className={styles.link}>
      <Icon name="tray" />
      <span>
        Tray, <span aria-hidden="true">{tray.length}</span>
        <span className="visually-hidden">{tray.length === 1 ? 'one piece' : `${tray.length} pieces`}</span>
      </span>
    </Link>
  );
}
