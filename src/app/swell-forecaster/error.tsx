'use client';

import { Button } from '@/components/ui/button';
import { Waves } from 'lucide-react';

export default function SwellForecasterError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container mx-auto px-4 pt-28 pb-16 flex flex-col items-center text-center gap-4">
      <Waves className="h-12 w-12 text-cyan-400" />
      <h2 className="text-2xl font-bold">The surf report hit a wipeout</h2>
      <p className="text-muted-foreground max-w-md">
        Something went wrong loading that forecast. Try again, or search a spot
        like “Le Moule” or “Petit Havre”.
      </p>
      <div className="flex gap-3">
        <Button onClick={() => reset()}>Try again</Button>
        <Button
          variant="outline"
          onClick={() => {
            window.location.href = '/swell-forecaster?spot=Le%20Moule';
          }}
        >
          Le Moule report
        </Button>
      </div>
    </div>
  );
}
