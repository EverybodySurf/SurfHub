'use client';

// Offline PWA support (Luis, 2026-12-30): registers /sw.js, shows an
// offline status pill only when actually offline. No floating
// download/install pill following the scroll (Luis, 2027-01-01) —
// offline download lives in the hamburger menu row.
import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export function OfflineSupport() {
  const { t } = useLanguage();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let cleanupSw: (() => void) | undefined;
    if ('serviceWorker' in navigator) {
      // Freshness (Luis, 2026-12-31: stale staging preview): never let
      // the HTTP cache serve an old sw.js, check for a new worker on
      // load and whenever the tab becomes visible again, and reload
      // once when a new worker takes control so the page can't sit on
      // old JS chunks. Guarded so first install doesn't loop.
      let reloading = false;
      const hadController = !!navigator.serviceWorker.controller;
      const onControllerChange = () => {
        if (!hadController || reloading) return;
        reloading = true;
        window.location.reload();
      };
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
      let registration: ServiceWorkerRegistration | null = null;
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          registration = reg;
          reg.update().catch(() => {});
        })
        .catch(() => {});
      const onVisible = () => {
        if (document.visibilityState === 'visible') registration?.update().catch(() => {});
      };
      document.addEventListener('visibilitychange', onVisible);
      cleanupSw = () => {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
        document.removeEventListener('visibilitychange', onVisible);
      };
    }
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      cleanupSw?.();
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  if (!offline) return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-[1400] flex -translate-x-1/2 items-center gap-2">
      {offline && (
        <span className="flex items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-sm text-white shadow-lg backdrop-blur">
          <WifiOff className="h-4 w-4" /> {t('offline.pill')}
        </span>
      )}
    </div>
  );
}
