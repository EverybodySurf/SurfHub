'use client';

import { useLanguage } from '@/lib/i18n';
import Link from 'next/link';
import Image from 'next/image';
import { Waves, HeartHandshake, Leaf, ShieldAlert, BookOpen, MessagesSquare } from 'lucide-react';


const content = {
  en: {
    eyebrow: 'The Social Surf Guide',
    title: 'Surf like a guest. Leave like family.',
    intro:
      'Every lineup is a small community with unwritten rules. This guide makes them written — not to gatekeep, but to welcome you in the right way. Learn the rhythm, respect the people who surf here every day, and the waves will share themselves.',
    sections: [
      {
        icon: Waves, title: 'In the lineup',
        items: [
          ['Closest to the peak has priority', 'The surfer nearest where the wave breaks owns it. If that is not you, do not take off — that is a drop-in, the one real sin.'],
          ['No snaking', 'Paddling around someone to steal position breaks trust faster than any wipeout. Wait your turn; waves come in sets.'],
          ['Paddle wide', 'Return to the lineup around the breaking zone, never through where people are riding. If caught inside, hold your board and take the whitewater — never ditch it toward others.'],
          ['Watch a set first', 'Sit on the shoulder for a few minutes. See where people take off, how the rotation flows, who is who. Then join the rhythm.'],
          ['Greet people', 'A smile and a “bonjour” change everything. Say where you are from, ask about the spot. Surfers love being asked.'],
          ['Share the stoke', 'Call someone into a wave, hoot for a good ride, help a beginner. Rotation means everyone eats.'],
        ],
      },
      {
        icon: HeartHandshake, title: 'Local priority, with respect',
        items: [
          ['Locals surf here in all conditions', 'The people in this lineup paddle out on flat days, clean the beach, and keep the spot alive year-round. Their priority is earned, not claimed.'],
          ['Earn your waves', 'Be patient, surf the shoulders and the smaller ones first, show you can handle yourself. Respect is noticed quickly — and returned.'],
          ['Never bring a crowd', 'Found a quiet spot? Keep it quiet. No geotags, no broadcasting sensitive breaks. Some places stay magical because they stay whispered.'],
        ],
      },
      {
        icon: Leaf, title: 'Steward the place',
        items: [
          ['Park with care', 'Do not block driveways, gates or narrow roads. Dawn patrol means dawn quiet — voices and doors down.'],
          ['Leave it cleaner', 'Take your trash, and one extra piece that is not yours. The reef gives us waves; we give back care.'],
          ['Reef-safe sunscreen', 'Coral is alive and fragile. Choose mineral, reef-safe sunscreen, and never stand on the reef.'],
          ['Support local businesses', 'Coffee, lunch, wax, a rental board — spend where you surf. The cafés and shops in our directory are the other half of this culture.'],
          ['A little French goes far', '“Bonjour” (hello), “Merci” (thanks), “S\'il vous plaît” (please), “Bonne session !” (have a good session). Try — effort is the greeting.'],
        ],
      },
      {
        icon: ShieldAlert, title: 'Safety, honestly',
        items: [
          ['Know your limits', 'Guadeloupe\'s reef breaks are powerful and shallow. If the spot is above your level, the beach is a fine seat — or pick a gentler break in the directory.'],
          ['Rips and reef', 'Learn the channel before you paddle out, watch where locals enter and exit, and never turn your back on a set. Booties help on coral.'],
          ['Leash on, board held', 'Always wear a leash, and hold onto your board. A loose board is a missile; a held board is seamanship.'],
          ['Check conditions', 'Look at the SurfHub surf reports, ask a local school, and when in doubt, do not go out.'],
        ],
      },
    ],
    historyTitle: 'A short, documented history',
    historyIntro:
      'Surfing\'s deepest roots are Polynesian — in Hawai\'i, heʻe nalu (wave sliding) was woven into daily life long before European ships arrived, and Native Hawaiian ambassadors like George Freeth (California, 1907) and Duke Kahanamoku (Australia, 1914–15) carried modern surfing to the world.',
    historyLocal:
      'In Guadeloupe, the documented story centers on Le Moule, on Grande-Terre\'s Atlantic coast: Karukera Surf Club, founded in 1985, is described as the island\'s first surf club; Damencourt hosted the French championships in 1993, the Pan-American championships in 1995, and European and world surf and bodyboard championships in 1997; and the French Surfing Federation later gave Le Moule its “Ville de Surf” label, the first overseas commune to receive it.',
    historyNote:
      'That is the documented skeleton — the living archive is richer. Photos, names, first boards, old contests: if your family holds a piece of Guadeloupe surf history, bring it to the forum and help us write the next chapter, with sources.',
    sources: 'Sources',
    forumCta: 'Share a memory in the forum',
    directoryCta: 'Explore the directory',
    shortTitle: 'The short version',
    short: 'Closest to the peak has priority · No drop-ins, no snaking · Paddle wide · Watch a set first · Say bonjour · Leave it cleaner · Know your limits',
  },
  fr: {
    eyebrow: 'Le Guide Social du Surf',
    title: 'Surfe comme un invité. Pars comme la famille.',
    intro:
      'Chaque line-up est une petite communauté avec ses règles non écrites. Ce guide les écrit — non pour fermer la porte, mais pour t\'accueillir de la bonne manière. Apprends le rythme, respecte celles et ceux qui surfent ici chaque jour, et les vagues se partageront.',
    sections: [
      {
        icon: Waves, title: 'Dans le line-up',
        items: [
          ['Priorité au plus proche du pic', 'Le surfeur le plus près de l\'endroit où la vague casse a la priorité. Si ce n\'est pas toi, ne pars pas — c\'est un drop-in, le seul vrai péché.'],
          ['Pas de snake', 'Contourner quelqu\'un à la rame pour voler sa position casse la confiance plus vite qu\'une chute. Attends ton tour ; les vagues arrivent en séries.'],
          ['Rame au large', 'Reviens au line-up en contournant la zone d\'impact, jamais à travers là où les gens surfent. Pris à l\'intérieur, tiens ta planche et encaisse la mousse — ne la lâche jamais vers les autres.'],
          ['Observe une série d\'abord', 'Assieds-toi sur l\'épaule quelques minutes. Regarde où les gens partent, comment tourne la rotation, qui est qui. Puis entre dans le rythme.'],
          ['Salue les gens', 'Un sourire et un « bonjour » changent tout. Dis d\'où tu viens, pose des questions sur le spot. Les surfeurs adorent qu\'on leur demande.'],
          ['Partage la stoke', 'Appelle quelqu\'un sur une vague, crie pour une belle ride, aide un débutant. La rotation, c\'est tout le monde qui mange.'],
        ],
      },
      {
        icon: HeartHandshake, title: 'Priorité locale, avec respect',
        items: [
          ['Les locaux surfent ici par tous les temps', 'Les gens de ce line-up rament aussi les jours plats, nettoient la plage et font vivre le spot toute l\'année. Leur priorité se mérite, elle ne se réclame pas.'],
          ['Mérite tes vagues', 'Sois patient, surfe d\'abord les épaules et les petites, montre que tu maîtrises. Le respect se remarque vite — et il se rend.'],
          ['N\'amène jamais une foule', 'Tu as trouvé un spot tranquille ? Garde-le tranquille. Pas de géotags, pas de diffusion des breaks sensibles. Certains lieux restent magiques parce qu\'ils restent murmurés.'],
        ],
      },
      {
        icon: Leaf, title: 'Prends soin du lieu',
        items: [
          ['Gare-toi avec soin', 'Ne bloque ni les entrées, ni les portails, ni les routes étroites. Dawn patrol rime avec silence à l\'aube — voix et portières doucement.'],
          ['Laisse plus propre', 'Emporte tes déchets, et un de plus qui n\'est pas à toi. Le récif nous donne des vagues ; on lui rend du soin.'],
          ['Crème solaire respectueuse du récif', 'Le corail est vivant et fragile. Choisis une crème minérale « reef-safe », et ne marche jamais sur le récif.'],
          ['Soutiens les commerces locaux', 'Un café, un déjeuner, de la wax, une planche de location — dépense là où tu surfes. Les cafés et boutiques de notre annuaire sont l\'autre moitié de cette culture.'],
          ['Un peu de français va loin', '« Bonjour », « Merci », « S\'il vous plaît », « Bonne session ! ». Essaie — l\'effort, c\'est déjà le salut.'],
        ],
      },
      {
        icon: ShieldAlert, title: 'La sécurité, honnêtement',
        items: [
          ['Connais tes limites', 'Les reef breaks de Guadeloupe sont puissants et peu profonds. Si le spot dépasse ton niveau, la plage est un beau siège — ou choisis un break plus doux dans l\'annuaire.'],
          ['Courants et récif', 'Apprends le chenal avant de ramer, regarde où les locaux entrent et sortent, et ne tourne jamais le dos à une série. Les chaussons aident sur le corail.'],
          ['Leash attaché, planche tenue', 'Porte toujours un leash, et tiens ta planche. Une planche libre est un missile ; une planche tenue, c\'est du métier.'],
          ['Vérifie les conditions', 'Regarde les rapports SurfHub, demande à une école locale, et en cas de doute, ne rentre pas.'],
        ],
      },
    ],
    historyTitle: 'Une histoire courte et documentée',
    historyIntro:
      'Les racines les plus profondes du surf sont polynésiennes — à Hawai\'i, le heʻe nalu (glisse sur les vagues) faisait partie de la vie quotidienne bien avant l\'arrivée des navires européens, et des ambassadeurs natifs hawaïens comme George Freeth (Californie, 1907) et Duke Kahanamoku (Australie, 1914–15) ont porté le surf moderne dans le monde.',
    historyLocal:
      'En Guadeloupe, l\'histoire documentée se concentre au Moule, sur la côte atlantique de Grande-Terre : le Karukera Surf Club, fondé en 1985, est décrit comme le premier club de surf de l\'île ; Damencourt a accueilli les championnats de France en 1993, les championnats panaméricains en 1995, et les championnats d\'Europe et du monde de surf et bodyboard en 1997 ; et la Fédération Française de Surf a ensuite décerné au Moule son label « Ville de Surf », première commune d\'outre-mer à le recevoir.',
    historyNote:
      'C\'est le squelette documenté — l\'archive vivante est plus riche. Photos, noms, premières planches, anciens contests : si ta famille détient un morceau de l\'histoire du surf guadeloupéen, apporte-le sur le forum et aide-nous à écrire le prochain chapitre, avec des sources.',
    sources: 'Sources',
    forumCta: 'Partager un souvenir sur le forum',
    directoryCta: 'Explorer l\'annuaire',
    shortTitle: 'La version courte',
    short: 'Priorité au plus proche du pic · Pas de drop-in, pas de snake · Rame au large · Observe une série d\'abord · Dis bonjour · Laisse plus propre · Connais tes limites',
  },
} as const;

const sources = [
  { label: 'Encyclopaedia Britannica — Duke Kahanamoku & surfing history', href: 'https://www.britannica.com/biography/Duke-Kahanamoku-Hawaiian-Royalty-1928635' },
  { label: 'University of Hawaiʻi at Mānoa Library — surfing timeline', href: 'https://guides.library.manoa.hawaii.edu/c.php?g=105252&p=687128' },
  { label: 'Wave Safari — Le Moule surf guide (Karukera 1985, championships, Ville de Surf)', href: 'https://dev.wavesafari.com/destinations/central-america-caribbean/guadeloupe/le-moule/' },
  { label: 'Que faire en Guadeloupe — Karukera Surf Club, founded 1985', href: 'https://www.quefaireenguadeloupe.fr/en/activites?commune=Le%20Moule' },
];

export function SurfGuide() {
  const { lang, setLang } = useLanguage();
  // Guide body is written in EN/FR; other site languages read it in English.
  const t = content[lang === 'fr' ? 'fr' : 'en'];
  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-24">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">{t.eyebrow}</p>
        <div className="flex shrink-0 rounded-full bg-muted p-1 text-sm font-semibold" role="group" aria-label="Language">
          {(['en', 'fr'] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              aria-pressed={(lang === 'fr' ? 'fr' : 'en') === l}
              className={`rounded-full px-3 py-1 uppercase transition ${(lang === 'fr' ? 'fr' : 'en') === l ? 'bg-primary text-primary-foreground shadow' : ''}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <h1 className="mt-1 max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">{t.title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{t.intro}</p>

      <div className="relative mt-8 aspect-[21/9] overflow-hidden rounded-3xl shadow-lg">
        <Image src="/hero/hero-03.webp" alt="Surfing in Guadeloupe" fill priority sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-5 pt-14 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/85">{t.shortTitle}</p>
          <p className="mt-1 font-semibold leading-snug">{t.short}</p>
        </div>
      </div>

      {t.sections.map((s) => (
        <section key={s.title} className="mt-12">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <s.icon className="h-6 w-6 text-primary" /> {s.title}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {s.items.map(([head, body]) => (
              <article key={head} className="rounded-2xl border bg-card p-5 shadow-sm">
                <h3 className="font-bold">{head}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="mt-14 rounded-3xl bg-muted/60 p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <BookOpen className="h-6 w-6 text-primary" /> {t.historyTitle}
        </h2>
        <p className="mt-3 leading-relaxed">{t.historyIntro}</p>
        <p className="mt-3 leading-relaxed">{t.historyLocal}</p>
        <p className="mt-3 leading-relaxed text-muted-foreground">{t.historyNote}</p>
        <h3 className="mt-5 text-sm font-bold uppercase tracking-wider">{t.sources}</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {sources.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{s.label}</a>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/forum" className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            <MessagesSquare className="h-4 w-4" /> {t.forumCta}
          </Link>
          <Link href="/directory" className="inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm font-semibold">
            {t.directoryCta}
          </Link>
        </div>
      </section>
    </main>
  );
}
