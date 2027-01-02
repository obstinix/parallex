import { excerpts } from '@/stand/excerpt.ts';
import { Opening } from '@/stand/opening.tsx';

export default async function Home() {
  return (
    <main id="content">
      <Opening excerpts={await excerpts()} />
    </main>
  );
}
