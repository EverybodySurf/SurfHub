'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Waves, List, MapPin, BarChart3, Users, ShoppingBag, Menu, LayoutDashboard, SlidersHorizontal, X, CircleUserRound, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggleButton } from '@/components/theme/theme-toggle-button';
import type { Session } from '@supabase/supabase-js';

export function Header() {
  const [session, setSession] = useState<Session | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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

  // Solid background only when scrolled — always overlay otherwise
  const isScrolled = scrolled || isAdminRoute;
  // Text: dark on scrollable pages, white on fullscreen pages (like home, surf-map) when not scrolled
  const isFullscreenPage = isHomePage || pathname?.startsWith('/surf-map');
  const textColor = isScrolled || !isFullscreenPage ? 'text-neutral-600 dark:text-neutral-200' : 'text-white';
  const menuIconColor = 'text-white'; // hamburger sits on a dark pill — always visible

  const navItems = [
    { href: '/', label: 'Home', icon: Waves },
    { href: '/surf-map', label: 'Surf/Amenities Map', icon: MapPin },
    { href: '/#feed-section', label: 'Feeds', icon: LayoutDashboard },
    { href: '/swell-forecaster', label: 'Surf Reports', icon: BarChart3 },
    { href: '/directory', label: 'Directory', icon: List },
    { href: '/guide', label: 'Surf Guide', icon: Waves },
    { href: '/forum', label: 'Forum', icon: Users },
    { href: '/marketplace', label: 'Marketplace', icon: ShoppingBag, comingSoon: true },
    ...(session ? [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }] : []),
    ...(session ? [{ href: "/admin", label: "Admin", icon: SlidersHorizontal, admin: true }] : []),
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
        className={`
          fixed top-0 left-0 right-0 z-[1200] h-16
          transition-all duration-300 ease-out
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

            {/* Hamburger menu — works on all screen sizes */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="relative z-20 rounded-full bg-black/35 p-2.5 shadow-lg ring-1 ring-white/25 backdrop-blur-md transition-colors hover:bg-black/50"
              aria-label="Menu"
            >
              <Menu className={`size-6 duration-200 ${menuIconColor} ${menuOpen ? 'rotate-180 scale-0 opacity-0' : ''}`} />
              <X className={`absolute inset-0 m-auto size-6 duration-200 ${menuIconColor} ${menuOpen ? 'rotate-0 scale-100 opacity-100' : '-rotate-180 scale-0 opacity-0'}`} />
            </button>

          </div>
        </div>

        {/* Dropdown menu — floating panel on all screens */}
        <div className={`${menuOpen ? 'block' : 'hidden'} bg-background/95 backdrop-blur-xl border border-border/20 shadow-2xl absolute right-4 top-16 w-80 rounded-2xl`}>
          <div className="px-4 py-6">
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
                        Soon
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
                  Login / Sign Up
                </Link>
              ) : (
                <button
                  onClick={() => { handleSignOut(); setMenuOpen(false); }}
                  className="flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-xl hover:bg-muted transition-colors w-full"
                >
                  <LogOut className="h-5 w-5 text-cyan-400" />
                  Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>

    </>
  );
}
