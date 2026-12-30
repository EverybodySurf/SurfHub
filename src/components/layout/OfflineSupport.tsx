'use client';

// Offline PWA support (Luis, 2026-12-30): registers /sw.js, shows an
// offline pill, and offers install when the browser allows it.
import { useEffect, useState } from 'react';
import { WifiOff, Download } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

type InstallPrompt = Event & { prompt: () => Promise<void> };

export function OfflineSupport() {
  const { t } = useLanguage();
  const [offline, setOffline] = useState(false);
  const [install, setInstall] = useState<InstallPrompt | null>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    const onPrompt = (e: Event) => { e.preventDefault(); setInstall(e as InstallPrompt); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      window.removeEventListener('beforeinstallprompt', onPrompt);
    };
  }, []);

  if (!offline && !install) return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-[1400] flex -translate-x-1/2 items-center gap-2">
      {offline && (
        <span className="flex items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-sm text-white shadow-lg backdrop-blur">
          <WifiOff className="h-4 w-4" /> {t('offline.pill')}
        </span>
      )}
      {install && !offline && (
        <button
          onClick={async () => { await install.prompt(); setInstall(null); }}
          className="flex items-center gap-2 rounded-full bg-pink-600 px-4 py-2 text-sm font-medium text-white shadow-lg"
        >
          <Download className="h-4 w-4" /> {t('offline.install')}
        </button>
      )}
    </div>
  );
}
