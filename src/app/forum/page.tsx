import type { Metadata } from 'next';
import { ForumClient } from '@/components/forum/ForumClient';

export const metadata: Metadata = {
  title: 'Forum — Speak Your Truth | SurfHub',
  description:
    'The SurfHub community forum: board rentals, today\u2019s conditions, spot stories and surf history, etiquette, gear, and meetups in Guadeloupe. No account — just your name and your voice.',
};

export default function ForumPage() {
  return <ForumClient />;
}
