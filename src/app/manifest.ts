import type { MetadataRoute } from 'next';
import { site } from '@/site.ts';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    start_url: '/',
    display: 'browser',
    icons: [
      { src: '/brand/tuggernaut-mark-mid.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/brand/tuggernaut-mark-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
    ],
  };
}
