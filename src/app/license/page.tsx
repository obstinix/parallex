import type { Metadata } from 'next';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { StruckTitle } from '@/field/struck-title.tsx';
import { site } from '@/site.ts';
import head from '../components/page.module.css';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'License',
  description: 'The components are free to copy and use. The website and its design are not.',
  alternates: { canonical: '/license/' },
};

const rows = [
  ['Use in your own site or app, also commercially', 'Yes', 'No'],
  ['Copy and change', 'Yes', 'Only with my written permission'],
  ['Recreate the pages, the layout or the home page', '', 'No, unless I have given written permission'],
  ['Be inspired by it and make something of your own', '', 'Yes, with visible credit'],
  ['Credit', 'Not shown to visitors. Keep the notice if you pass on the source', `Inspired by ${site.name} (${site.url}) by ${site.author}`],
] as const;

async function readLicense() {
  const text = (await readFile(join(process.cwd(), 'LICENSE'), 'utf8')).replaceAll('\r\n', '\n').trim();
  return text.split(/\n{2,}/).map((block) => ({
    text: block.split('\n').map((line) => line.trim()).join(' '),
    heading: /^\d+\. [A-Z' ]+$/.test(block.trim()),
    quoted: /^ {4}/.test(block),
  }));
}

export default async function License() {
  const blocks = await readLicense();
  return (
    <main id="content" className={head.page}>
      <header className={head.head}>
        <StruckTitle>License</StruckTitle>
        <p>The components are free to copy and use. The website and its design are not.</p>
      </header>
      <div className={styles.terms}>
        <table>
          <thead>
            <tr>
              <td />
              <th scope="col">Components</th>
              <th scope="col">The website and its design</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([what, components, website]) => (
              <tr key={what}>
                <th scope="row">{what}</th>
                <td>{components}</td>
                <td>{website}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          To ask for permission, <a href={`${site.repository}/issues`}>open an issue</a> and say what you want to use and where.
        </p>
        <section aria-label="The full text">
          {blocks.map(({ text, heading, quoted }) => (heading ? <h2 key={text}>{text}</h2> : <p key={text} data-quoted={quoted || undefined}>{text}</p>))}
        </section>
        <p>
          The fonts keep their own license, the SIL Open Font License 1.1: <a href="/stage/mona-sans-license.txt">Mona Sans</a> and{' '}
          <a href="/stage/sometype-mono-license.txt">Sometype Mono</a>.
        </p>
      </div>
    </main>
  );
}
