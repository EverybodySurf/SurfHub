import type { Metadata } from 'next';
import { SurfGuide } from '@/components/guide/SurfGuide';

export const metadata: Metadata = {
  title: 'Social Surf Guide — Lineup Etiquette | SurfHub',
  description:
    'The unwritten rules, written with love: lineup etiquette in plain words — closest to the peak has priority, paddle wide, hold on to your board.',
};

export default function GuidePage() {
  return <SurfGuide />;
}
