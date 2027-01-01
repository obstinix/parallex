'use client';

import { useSheet } from '@/field/provider.tsx';
import { ButtonLink } from './button.tsx';
import styles from './lost.module.css';

export function Lost() {
  useSheet();
  return (
    <main id="content" className={styles.lost}>
      <div data-clear="17" data-clear-radius="0">
        <h1>No pull here.</h1>
        <p>This address has no page, so the filings have nothing to point at.</p>
      </div>
      <ButtonLink href="/components/">Browse components</ButtonLink>
    </main>
  );
}
