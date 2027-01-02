import type { MetadataRoute } from 'next';
import { describe, site } from '@/site.ts';
import { index } from '../../.generated/index.ts';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    description: describe(index.length),
    start_url: '/',
    display: 'browser',
    icons: [
      { src: '/brand/tuggernaut-mark-mid.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/brand/tuggernaut-mark-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
