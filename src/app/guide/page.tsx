import type { Metadata } from 'next';
import { SurfGuide } from '@/components/guide/SurfGuide';

export const metadata: Metadata = {
  title: 'Social Surf Guide — Lineup Etiquette & Stewardship | SurfHub',
  description:
    'The unwritten rules, written with love: lineup etiquette, local priority, spot stewardship, safety, and a short documented history of surfing in Guadeloupe. EN/FR.',
};

export default function GuidePage() {
  return <SurfGuide />;
}
