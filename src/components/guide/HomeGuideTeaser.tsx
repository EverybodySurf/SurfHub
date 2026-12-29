// Homepage surf-guide teaser (Luis, 2026-12-29): hero → map →
// directory → guide teaser → feed. Compact invitation only — the
// full FR/EN guide lives at /guide.
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Waves, HeartHandshake, Leaf, ShieldAlert } from 'lucide-react';

const highlights = [
  { icon: Waves, label: 'Lineup etiquette', text: 'Closest to the peak has priority. No drop-ins, no snaking.' },
  { icon: HeartHandshake, label: 'Local priority', text: 'Respect earned, waves shared. Say bonjour.' },
  { icon: Leaf, label: 'Stewardship', text: 'Leave it cleaner than you found it.' },
  { icon: ShieldAlert, label: 'Safety', text: 'Know your limits, watch a set first.' },
];

const shortVersion =
  'Closest to the peak has priority · No drop-ins, no snaking · Paddle wide · Watch a set first · Say bonjour · Leave it cleaner · Know your limits';

export function HomeGuideTeaser() {
  return (
    <div className="mx-auto max-w-6xl">
      <Link
        href="/guide"
        className="group relative block overflow-hidden rounded-3xl shadow-lg ring-1 ring-black/5"
        aria-label="Open the Social Surf Guide, English and French"
      >
        <div className="relative aspect-[16/10] sm:aspect-[21/9]">
          <Image
            src="/hero/hero-03.webp"
            alt="Surfing in Guadeloupe"
            fill
            loading="lazy"
            sizes="(max-width: 1280px) 100vw, 1152px"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-teal-300">
              The Social Surf Guide · EN / FR
            </p>
            <h2 className="mt-1 max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-4xl">
              Surf like a guest. Leave like family.
            </h2>
            <p className="mt-2 hidden max-w-xl text-sm text-white/85 sm:block sm:text-base">
              The unwritten rules, written with love — lineup etiquette,
              local priority, stewardship, safety, and a short documented
              history of surfing in Guadeloupe.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black shadow transition group-hover:bg-teal-100">
              Read the guide
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {highlights.map(({ icon: Icon, label, text }) => (
          <Link
            key={label}
            href="/guide"
            className="rounded-2xl bg-muted/50 p-4 ring-1 ring-black/5 transition hover:bg-muted"
          >
            <Icon className="h-5 w-5 text-teal-500" />
            <p className="mt-2 text-sm font-bold">{label}</p>
            <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{text}</p>
          </Link>
        ))}
      </div>

      <p className="mt-4 rounded-full bg-muted/50 px-4 py-2.5 text-center text-xs font-medium text-muted-foreground ring-1 ring-black/5 sm:text-sm">
        <span className="font-bold text-foreground">The short version: </span>
        {shortVersion}
      </p>
    </div>
  );
}
