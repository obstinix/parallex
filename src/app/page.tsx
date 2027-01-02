import { excerpts } from '@/opening/excerpt.ts';
import { Opening } from '@/opening/opening.tsx';

export default async function Home() {
  return (
    <main id="content">
      <Opening excerpts={await excerpts()} />
    </main>
  );
}
