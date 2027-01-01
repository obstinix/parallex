import type { Metadata } from 'next';
import { index } from '../../../.generated/index.ts';
import { StruckTitle } from '@/field/struck-title.tsx';
import { Shelf } from '@/ui/shelf.tsx';
import styles from './page.module.css';

export const metadata: Metadata = { title: 'Components', description: 'Every component in Parallex, running.' };

export default function Components() {
  return (
    <main id="content" className={styles.page}>
      <header className={styles.head}>
        <StruckTitle>Components</StruckTitle>
        <p>
          {index.length === 1 ? 'One piece' : `${index.length} pieces`} so far. Open it, change its numbers, take it.
        </p>
      </header>
      <Shelf />
    </main>
  );
}
