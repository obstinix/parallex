'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Icon } from '@/ui/icons.tsx';
import styles from './beside.module.css';

type End = { id: string; name: string };

export function Beside({ before, after }: { before: End; after: End }) {
  const router = useRouter();

  useEffect(() => {
    const turn = (event: KeyboardEvent) => {
      if (event.target !== document.body || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const to = { ArrowLeft: before, ArrowRight: after }[event.key];
      if (to) router.push(`/components/${to.id}/`);
    };
    window.addEventListener('keydown', turn);
    return () => window.removeEventListener('keydown', turn);
  }, [router, before, after]);

  return (
    <nav className={styles.beside} aria-label="Next to this one">
      <Link href={`/components/${before.id}/`} rel="prev">
        <Icon name="back" />
        <span>{before.name}</span>
      </Link>
      <Link href={`/components/${after.id}/`} rel="next">
        <span>{after.name}</span>
        <Icon name="next" />
      </Link>
    </nav>
  );
}
