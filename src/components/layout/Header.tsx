'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Waves, List, MapPin, BarChart3, Users, ShoppingBag, Menu, LayoutDashboard, SlidersHorizontal, X, CircleUserRound, LogOut, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggleButton } from '@/components/theme/theme-toggle-button';
import type { Session } from '@supabase/supabase-js';
import { LanguageToggle, useLanguage } from '@/lib/i18n';

export function Header() {
  const { t } = useLanguage();
  const [session, setSession] = useState<Session | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  // iPad/iPhone Safari's address bar overlays the top of the layout
  // viewport and expands/collapses as you scroll, covering fixed
  // top-anchored UI (Luis, 2026-12-29: collapsed wave logo covered
  // scrolling down, clear scrolling up). Track the visual viewport's
  // offset so fixed header elements sit below the visible chrome.
  const [chromeOffset, setChromeOffset] = useState(0);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // iPad Safari reports a Macintosh UA; touch points give it away.
    setIsIOS(
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => setChromeOffset(Math.max(0, vv.offsetTop));
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, []);

  // Collapsed toggle position: Luis 2026-12-29 clarified the ORIGINAL
  // pre-Safari-fix spot (button at safe-area + 0, icon glyph 8px below
  // that via pt-2 — the position it sat in when scrolling up with the
  // bar cleared) was perfect; pin it there permanently. The 60px/46px
  // floors added to clear the expanded bar sat too low. So: 8px floor
  // on iOS (essentially the original spot), and only if the visual
  // viewport reports Safari chrome overlapping further than that does
  // it drop to the closest visible point below the chrome.
  const collapsedTop = Math.max(chromeOffset, isIOS ? 8 : 0);
  const supabase = createClient();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
  }, [supabase]);

  const isHomePage = pathname === '/';
  const isAdminRoute = pathname?.startsWith('/admin');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight);
    window.addEventListener('scroll', onScroll);
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  // Escape closes the menu (Luis, 2026-12-29: closing must be obvious)
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Solid background only when scrolled — always overlay otherwise
  const isScrolled = scrolled || isAdminRoute;
  // Text: dark on scrollable pages, white on fullscreen pages (like home, surf-map) when not scrolled
  const isFullscreenPage = isHomePage || pathname?.startsWith('/surf-map');
  const textColor = isScrolled || !isFullscreenPage ? 'text-neutral-600 dark:text-neutral-200' : 'text-white';

  // Menu order mirrors the homepage scroll (Luis, 2026-12-29):
  // Home → Map → Guide → Reports → Forum → Feeds → Directory last.
  const navItems = [
    { href: '/', label: t('nav.home'), icon: Waves },
    { href: '/surf-map', label: t('nav.map'), icon: MapPin },
    { href: '/guide', label: t('nav.guide'), icon: Waves },
    { href: '/swell-forecaster', label: t('nav.reports'), icon: BarChart3 },
    { href: '/forum', label: t('nav.forum'), icon: Users },
    { href: '/#feed-section', label: t('nav.feeds'), icon: LayoutDashboard },
    { href: '/directory', label: t('nav.directory'), icon: List },
    { href: '/marketplace', label: t('nav.marketplace'), icon: ShoppingBag, comingSoon: true },
    ...(session ? [{ href: "/dashboard", label: t('nav.dashboard'), icon: LayoutDashboard }] : []),
    ...(session ? [{ href: "/admin", label: t('nav.admin'), icon: SlidersHorizontal, admin: true }] : []),
  ];

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      {/* Backdrop overlay when menu is open — click to close */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[1150]"
          onClick={() => setMenuOpen(false)}
        />
      )}
    <header className="relative z-[1200]">
      <nav
        style={{
          top: `calc(env(safe-area-inset-top, 0px) + ${chromeOffset}px)`,
          // Slide fully out even when offset below the Safari chrome.
          transform: headerHidden
            ? `translateY(calc(-100% - ${chromeOffset}px - env(safe-area-inset-top, 0px)))`
            : 'translateY(0)',
        }}
        className={`
          fixed left-0 right-0 z-[1200] h-16
          transition-all duration-300 ease-out
          ${headerHidden ? 'pointer-events-none' : ''}
          ${isScrolled ? 'bg-background/5 backdrop-blur-sm' : 'bg-transparent'}
        `}
      >
        <div className="flex h-16 items-center justify-between px-4 max-w-screen-2xl mx-auto">
          {/* Logo — home button */}
          <Link href="/" className="flex items-center space-x-2">
            <Waves className="h-6 w-6 text-pink-500 shrink-0" />
            <span className={`font-black text-lg ${textColor} transition-colors duration-300`}>
              SurfHub<span className="text-cyan-400 ml-1">GP</span>
            </span>
          </Link>

          {/* Right section — just hamburger menu */}
          <div className="flex items-center">
            <LanguageToggle className={textColor} />

            {/* Hamburger menu — works on all screen sizes */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="relative z-20 p-2.5 rounded-lg hover:bg-white/10 transition-colors"
              aria-label={t('nav.menu')}
              aria-expanded={menuOpen}
            >
              <Menu className={`size-6 duration-200 ${textColor} ${menuOpen ? 'rotate-180 scale-0 opacity-0' : ''}`} />
              <X className={`absolute inset-0 m-auto size-6 duration-200 ${textColor} ${menuOpen ? 'rotate-0 scale-100 opacity-100' : '-rotate-180 scale-0 opacity-0'}`} />
            </button>

            {/* Hide header button */}
            <button
              onClick={() => { setHeaderHidden(true); setMenuOpen(false); }}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors opacity-40 hover:opacity-100"
              aria-label={t('nav.hideHeader')}
            >
              <svg className={`h-4 w-4 ${textColor}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="18 15 12 9 6 15" />
              </svg>
            </button>
          </div>
        </div>

        {/* Dropdown menu — floating panel on all screens */}
        {/* iPhone Safari: panel must fit between header and bottom bar —
            cap height to dynamic viewport minus safe areas, scroll inside
            so every item stays reachable (Luis, 2026-12-30). */}
        <div
          style={{ maxHeight: 'calc(100dvh - 5rem - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))' }}
          className={`${menuOpen ? 'block' : 'hidden'} bg-background/95 backdrop-blur-xl border border-border/20 shadow-2xl absolute right-4 top-16 w-80 max-w-[calc(100vw-2rem)] rounded-2xl overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]`}
        >
          <div className="relative px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))]">
            <button
              onClick={() => setMenuOpen(false)}
              aria-label={t('nav.closeMenu')}
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
            <nav className="grid grid-cols-1 gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const isComingSoon = (item as any).comingSoon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-center md:justify-start gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-cyan-500/10 text-cyan-500'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <item.icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-cyan-500' : 'text-cyan-400'}`} />
                    <span className="flex-1">{item.label}</span>
                    {isComingSoon && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-500 border border-amber-500/30 rounded-full px-2 py-0.5">
                        {t('nav.soon')}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Theme toggle & auth actions inside dropdown */}
            <div className="flex flex-col gap-3 mt-6 pt-6 border-t border-border/20">
              <div className="flex justify-center">
                <ThemeToggleButton scrolled={isScrolled} />
              </div>
              {!session ? (
                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-xl hover:bg-muted transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  <CircleUserRound className="h-5 w-5 text-cyan-400" />
                  {t('nav.login')}
                </Link>
              ) : (
                <button
                  onClick={() => { handleSignOut(); setMenuOpen(false); }}
                  className="flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-xl hover:bg-muted transition-colors w-full"
                >
                  <LogOut className="h-5 w-5 text-cyan-400" />
                  {t('nav.signOut')}
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>

      {/* Header toggle button — appears when header is hidden.
          Original look Luis loved (Luis, 2026-12-29): bare small pink
          Waves + chevron, top-center, no pill/background. Hardening is
          invisible only: full-opacity pink (was /70), a soft drop shadow
          so it reads over light map/feed sections, a >=40px tap target
          via padding, safe-area offset, z above map/sticky, below modals.
          Top offset keeps it below iPad Safari's URL bar in both scroll
          directions (see chromeOffset above). */}
      <button
        onClick={() => setHeaderHidden(false)}
        style={{ top: `calc(env(safe-area-inset-top, 0px) + ${collapsedTop}px)` }}
        className={`fixed left-1/2 z-[1250] flex min-h-10 min-w-14 -translate-x-1/2 items-start justify-center gap-0.5 pt-2 transition-all duration-300 [filter:drop-shadow(0_1px_2px_rgb(0_0_0/0.45))] ${
          headerHidden
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-16 opacity-0'
        }`}
        aria-label={t('nav.showHeader')}
        aria-hidden={!headerHidden}
        tabIndex={headerHidden ? 0 : -1}
      >
        <Waves className="h-4 w-4 text-pink-500" />
        <ChevronDown className="h-3 w-3 text-pink-500" />
      </button>
    </>
  );
}
