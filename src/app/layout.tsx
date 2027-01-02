import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { FieldProvider } from '@/field/provider.tsx';
import { describe, site } from '@/site.ts';
import { TrayLink } from '@/tray/tray-link.tsx';
import { Bar } from '@/ui/bar.tsx';
import { groundScript } from '@/ui/ground-script.ts';
import { index } from '../../.generated/index.ts';
import '@/styles/tokens.css';
import '@/styles/base.css';

const sans = localFont({
  src: '../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-standard-normal.woff2',
  variable: '--font-sans',
  weight: '200 900',
  declarations: [{ prop: 'font-stretch', value: '75% 125%' }],
  display: 'swap',
});

const mono = localFont({
  src: '../../node_modules/@fontsource-variable/sometype-mono/files/sometype-mono-latin-wght-normal.woff2',
  variable: '--font-mono',
  weight: '400 700',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Tuggernaut: interface motion you can pick up', template: '%s, Tuggernaut' },
  description: describe(index.length),
  openGraph: { type: 'website', siteName: site.name, images: [{ url: '/brand/share.jpg', width: 1200, height: 630, alt: 'A sheet of denim with the words: Interface motion you can pick up. It is torn open, and behind it is a yellow wall with real things on it.' }] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#dde1e5' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1216' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: groundScript }} />
      </head>
      <body>
        <a className="skip" href="#content">Skip to content</a>
        <FieldProvider>
          <Bar />
          {children}
          <TrayLink />
        </FieldProvider>
      </body>
    </html>
  );
}
