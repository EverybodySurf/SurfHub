import type { Metadata } from 'next';
import { PaddleOutGame } from '@/components/game/PaddleOutGame';

export const metadata: Metadata = {
  title: 'Paddle Out — Level 1: Point Break | SurfHub',
  description:
    'Read the break, paddle wide around the peak, find the channel, reach the lineup. The unwritten rules, playable.',
};

export default function PaddleOutPage() {
  return <PaddleOutGame />;
}
