import type { Metadata } from 'next';
import { excerpts } from '@/stand/excerpt.ts';
import { Opening } from '@/stand/opening.tsx';

export const metadata: Metadata = {
  title: 'The field',
  description: 'A sheet of iron filings that answers to five working controls, and the source of each beside it.',
  alternates: { canonical: '/field/' },
};

export default async function FieldPage() {
  return (
    <main id="content">
      <Opening excerpts={await excerpts()} />
    </main>
  );
}
