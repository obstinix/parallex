import type { Metadata } from 'next';
import { index } from '../../../.generated/index.ts';
import { Catalogue } from '@/catalogue/catalogue.tsx';
import { StruckTitle } from '@/field/struck-title.tsx';
import styles from './page.module.css';

export const metadata: Metadata = { title: 'Components', description: 'Every component in Tuggernaut, running.' };

export default function Components() {
  return (
    <main id="content" className={styles.page}>
      <header className={styles.head}>
        <StruckTitle>Components</StruckTitle>
        <p>
          {index.length} pieces. Play with one where it stands, or open it to change its numbers and take it.
        </p>
      </header>
      <Catalogue />
    </main>
  );
}
