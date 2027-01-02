import type { Metadata } from 'next';
import { StruckTitle } from '@/field/struck-title.tsx';
import { Tray } from '@/tray/tray.tsx';
import styles from '../components/page.module.css';

export const metadata: Metadata = {
  title: 'Tray',
  description: 'Several components, taken with one install command or one prompt.',
};

export default function TrayPage() {
  return (
    <main id="content" className={styles.page}>
      <header className={styles.head}>
        <StruckTitle>Tray</StruckTitle>
      </header>
      <Tray />
    </main>
  );
}
