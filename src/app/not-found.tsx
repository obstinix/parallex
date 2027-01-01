import type { Metadata } from 'next';
import { Lost } from '@/ui/lost.tsx';

export const metadata: Metadata = { title: 'Nothing here' };

export default function NotFound() {
  return <Lost />;
}
