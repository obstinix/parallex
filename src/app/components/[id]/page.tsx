import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Bench } from '@/bench/bench.tsx';
import type { Form, Listing, Piece } from '@/bench/types.ts';
import { readSource } from '@/code/read.ts';
import { briefOf, litLines, renderCode } from '@/code/render.ts';
import { type Language, valueAfter } from '@/code/values.ts';
import { arrangementOf } from '@/catalogue/arrange.ts';
import { StruckTitle } from '@/field/struck-title.tsx';
import { usage } from '@/publish/plain.ts';
import { installCommand, site } from '@/site.ts';
import { Beside } from '@/library/beside.tsx';
import { Kin } from '@/library/kin.tsx';
import { TrayButton } from '@/tray/tray-button.tsx';
import { index } from '../../../../.generated/index.ts';
import { library } from '../../../../.generated/library.ts';
import { CostLine } from '@/bench/cost-line.tsx';
import styles from './page.module.css';

type Given = { params: Promise<{ id: string }> };

const files: Record<Form, [string, Language]> = { react: ['react.tsx', 'tsx'], html: ['vanilla.html', 'html'] };

export const dynamicParams = false;
export const generateStaticParams = () => library.map(({ meta }) => ({ id: meta.id }));

const find = async (params: Given['params']) => {
  const { id } = await params;
  return library.find(({ meta }) => meta.id === id);
};

export async function generateMetadata({ params }: Given): Promise<Metadata> {
  const found = await find(params);
  if (!found) return {};
  const { meta } = found;
  return {
    title: meta.name,
    description: meta.sentence,
    alternates: { canonical: `/components/${meta.id}/` },
    openGraph: { type: 'website', siteName: site.name, title: meta.name, description: meta.sentence, images: [{ url: `/share/${meta.id}.jpg`, width: 1200, height: 630, alt: meta.name }] },
  };
}

export default async function ComponentPage({ params }: Given) {
  const found = await find(params);
  if (!found) notFound();
  const { meta, folder, size } = found;
  const at = index.findIndex((entry) => entry.id === meta.id);
  const beside = (step: number) => {
    const { id, name } = index[(at + step + index.length) % index.length]!;
    return { id, name };
  };
  const kin = library
    .filter((each) => meta.related.includes(each.meta.id))
    .map(({ meta: { id, name, sentence } }) => ({ id, name, sentence, boxed: arrangementOf(id).boxed === true }));

  const list = async (form: Form): Promise<Listing> => {
    const [file, language] = files[form];
    const source = (await readFile(join(process.cwd(), 'components', folder, file), 'utf8')).replaceAll('\r\n', '\n');
    const reading = await readSource(source, language);
    const lit = litLines(source, meta.parts.map((part) => ({ name: part.name, lines: part[form] })));
    const brief = briefOf(source);
    return {
      source,
      values: reading.values,
      code: renderCode(reading, lit, 0, brief),
      rest: renderCode(reading, lit, brief),
      lines: reading.lines.length,
      brief,
    };
  };
  const listing = { react: await list('react'), html: await list('html') };
  const standing = (form: Form, text: string) => valueAfter(listing[form].source, listing[form].values, text)!;
  const piece: Piece = {
    meta,
    listing,
    size,
    dials: meta.options.map((option) => ({
      ...option,
      standard: standing('react', option.react).text,
      index: { react: standing('react', option.react).index, html: standing('html', option.html).index },
    })),
    install: installCommand(meta.id),
    namespace: `${site.url}/r/{name}.json`,
    server: 'npx shadcn@latest mcp init',
  };

  return (
    <main id="content" className={styles.page}>
      <header className={styles.head}>
        <StruckTitle>{meta.name}</StruckTitle>
        <p>{meta.sentence}</p>
        <div className={styles.keep}>
          <TrayButton id={meta.id} name={meta.name} />
        </div>
      </header>

      <Bench piece={piece} usage={usage(meta)} />

      <section className={styles.section} data-section="How it works">
        <h2>How it works</h2>
        <p className={styles.prose}>{meta.how}</p>
      </section>

      <section className={styles.section} data-section="Props">
        <h2>Props</h2>
        <div className={styles.scroll} tabIndex={0} role="region" aria-label="Props">
          <table role="table">
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">Prop</th>
                <th scope="col" role="columnheader">Type</th>
                <th scope="col" role="columnheader">Default</th>
                <th scope="col" role="columnheader">What it does</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {meta.props.map((prop) => (
                <tr key={prop.name} role="row">
                  <th scope="row" role="rowheader">
                    <code>{prop.name}</code>
                  </th>
                  <td role="cell">
                    <code>{prop.type}</code>
                  </td>
                  <td role="cell">{prop.standard ? <code>{prop.standard}</code> : null}</td>
                  <td role="cell">{prop.does}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section} data-section="Keyboard and motion">
        <h2>Keyboard and reduced motion</h2>
        <div>
          <dl className={styles.keys}>
            {meta.keys.map((key) => (
              <div key={key.press}>
                <dt>{key.press}</dt>
                <dd>{key.does}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.prose}>{meta.calm}</p>
        </div>
      </section>

      <section className={styles.section} data-section="Cost">
        <h2>What it costs</h2>
        <dl className={styles.costs}>
          <div>
            <dt>Script time per frame, on this machine</dt>
            <dd>
              <CostLine />
            </dd>
          </div>
          <div>
            <dt>Size, minified and compressed</dt>
            <dd>{(size.react / 1000).toFixed(1)} KB for React, without React itself</dd>
          </div>
          <div>
            <dt>Dependencies</dt>
            <dd>{meta.dependencies.join(', ') || 'None beyond React'}</dd>
          </div>
        </dl>
      </section>

      <section className={styles.section} data-section="Goes with it">
        <h2>Goes with it</h2>
        <Kin entries={kin} />
      </section>

      <Beside before={beside(-1)} after={beside(1)} />
    </main>
  );
}
