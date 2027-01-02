import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Behaviours } from '@/home/behaviours.tsx';
import { Footer } from '@/home/footer.tsx';
import { Label, type Side } from '@/home/label.tsx';
import { More } from '@/home/more.tsx';
import { Name } from '@/home/name.tsx';
import { Sight } from '@/home/sight.tsx';
import { Slow } from '@/home/slow.tsx';
import { Swatch } from '@/home/swatch.tsx';
import { Opening } from '@/opening/opening.tsx';
import { tools, writePrompt } from '@/prompts/build.ts';
import { excerptOf } from '@/stand/excerpt.ts';
import { library } from '../../.generated/library.ts';
import { version } from '../../package.json';
import styles from './page.module.css';

const LABELLED = 'zip';

async function readLabel() {
  const { meta, folder, size } = library.find((entry) => entry.meta.id === LABELLED)!;
  const read = (name: string) => readFile(join(process.cwd(), 'components', folder, name), 'utf8');
  const [react, html] = await Promise.all([read('react.tsx'), read('vanilla.html')]);
  const sides = tools.map(({ id, name }): Side => {
    const { message, first } = writePrompt(meta, { tool: id, model: '', project: 'react', task: 'add', change: '', values: {} }, { react, html });
    return { id, name, message, first };
  });
  const facts = { id: meta.id, name: meta.name, version, license: 'MIT', dependencies: meta.dependencies.length, size: `${(size.react / 1000).toFixed(1)} KB` };
  return { sides, facts };
}

export default async function Home() {
  const [excerpt, label] = await Promise.all([excerptOf('tearing-cloth'), readLabel()]);
  return (
    <>
      <main id="content">
        <Opening />
        <div className={styles.ground}>
          <More count={library.length} />
          <Swatch excerpt={excerpt} />
          <Behaviours />
          <Slow />
          <Label {...label} />
        </div>
        <Sight />
        <div className={styles.ground}>
          <Name />
        </div>
      </main>
      <Footer version={version} />
    </>
  );
}
