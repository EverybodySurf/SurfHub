'use client';

/**
 * One door for site language (Luis, 2026-12-29): first visit follows
 * the browser's preferred language (French browser → French site,
 * English → English, anything else → English); a manual FR|EN toggle
 * choice persists in localStorage and wins thereafter.
 *
 * UI chrome strings live here. Content itself (videos, articles,
 * forum posts, place names/stories) stays in its original language.
 */
import {
  createContext, useCallback, useContext, useEffect, useState,
  type ReactNode,
} from 'react';

export type Lang = 'en' | 'fr';

const STORAGE_KEY = 'surfhub-lang';

const en = {
  // Header / footer
  'nav.home': 'Home',
  'nav.map': 'Surf/Amenities Map',
  'nav.feeds': 'Feeds',
  'nav.reports': 'Surf Reports',
  'nav.directory': 'Directory',
  'nav.guide': 'Surf Guide',
  'nav.forum': 'Forum',
  'nav.marketplace': 'Marketplace',
  'nav.dashboard': 'Dashboard',
  'nav.admin': 'Admin',
  'nav.soon': 'Soon',
  'nav.login': 'Login / Sign Up',
  'nav.signOut': 'Sign Out',
  'nav.menu': 'Menu',
  'nav.hideHeader': 'Hide header',
  'nav.showHeader': 'Show header',
  'nav.language': 'Language',
  'footer.tagline': 'built for people and lovers of waves',

  // Homepage hero / map
  'home.tagline':
    'Surfing is one of the magical treasures this world has to offer. Dive in and be a part of it.',
  'home.scrollCue': 'Scroll down to explore the Guadeloupe surf scene',
  'home.exploreMap': 'Explore Guadeloupe',
  'home.placesPull': 'Places that pull you in',
  'home.placesPullAria': 'Scroll down to Places that pull you in',
  'map.gestureHint': 'Use two fingers to move the map',

  // Search + feed
  'search.listening': 'Listening…',
  'search.placeholder': 'Search videos, or "surf report Le Moule"...',
  'search.aria': 'Search surf videos, or surf report plus a spot',
  'search.clear': 'Clear search',
  'search.pressEnterReport': 'Press Enter for the surf report',
  'search.pressEnterReportFor': 'Press Enter for the surf report for {spot}.',
  'search.searchingFor': 'Searching for “{q}”…',
  'search.resultsFor': '{count} result(s) for “{q}”',
  'search.searchingVideos': 'Searching surf videos…',
  'search.error': 'Search hit a snag ({error}). Try again in a moment.',
  'search.noResults': 'No surf videos found for “{q}”. Try another search.',
  'feed.local': 'Local',
  'feed.global': 'Global',
  'feed.feelGood': 'Feel Good',
  'feed.curated': 'Curated daily • More coming soon',
  'feed.today': 'Today',
  'feed.yesterday': 'Yesterday',
  'feed.earlier': 'Earlier',
  'feed.post': 'post',
  'feed.posts': 'posts',
  'feed.openArticle': 'Open article',
  'article.close': 'Close article',
  'article.readOriginal': 'Read the original',

  // Directory
  'dir.eyebrow': 'The Directory',
  'dir.title': 'Places that pull you in',
  'dir.intro':
    "Beaches, cafés, board rentals and stays around Guadeloupe's breaks — every place with its story. Tap one to dive in.",
  'dir.exploreFull': 'Explore the full directory',
  'dir.searchPlaceholder': 'Search beaches, cafés, rentals, areas… try “Moule” or “coffee”',
  'dir.searchAria': 'Search the directory',
  'dir.clearSearch': 'Clear directory search',
  'dir.all': 'All',
  'dir.noMatch': 'Nothing in our directory matches that yet.',
  'dir.noMatchHint': 'Try a beach, an area like Le Moule, or a category — or clear the search.',
  'dir.showEverything': 'Show everything',
  'dir.seeAll': 'See all {count} places in the directory',
  'dir.openFull': 'Open the full directory',
  'dir.keepScrolling': 'Keep scrolling for the feed ↓',
  'dir.place': 'place',
  'dir.places': 'places',
  'dir.forQuery': 'for “{q}”',
  'dir.pageEyebrow': 'Guadeloupe first',
  'dir.pageTitle': 'Places that pull you in.',
  'dir.pageIntro':
    '{spots} beaches and breaks, and the cafés, restaurants, shops, rentals and stays around them — {total} places, each with its story. Browse the images, or search and get a quick answer from our own directory.',
  'dir.back': 'Directory',
  'dir.photoSoon': 'Photo coming soon',
  'dir.story': 'The story',
  'dir.storyCredit': 'Story: SurfHub editorial, from local directory data',
  'dir.placeholderNote': "We would rather show a placeholder than someone else's picture.",
  'dir.goodToKnow': 'Good to know',
  'dir.website': 'Website',
  'dir.seeOnMap': 'See it on the SurfHub map',
  'dir.directions': 'Directions',
  'dir.etiquette': 'Lineup etiquette — the Social Surf Guide',
  'dir.lowKey': 'Low-key spot — no pin here on purpose. Ask locally, tread lightly.',
  'dir.nearby': 'Nearby in the directory',
  'dir.fromSpot': 'from {spot}',
  'cat.surf-spot': 'Beaches & Spots',
  'cat.cafe': 'Cafés & Snacks',
  'cat.restaurant': 'Restaurants & Bars',
  'cat.surf-shop': 'Surf Shops & Schools',
  'cat.board-rental': 'Board Rentals',
  'cat.lodging': 'Stays',
  'cat.grocery': 'Groceries',
  'cat.gas-station': 'Gas',
  'cat.parking': 'Parking',
  'fact.Wave': 'Wave',
  'fact.Level': 'Level',
  'fact.Best season': 'Best season',
  'fact.Swell': 'Swell',
  'fact.Wind': 'Wind',
  'fact.Watch out': 'Watch out',
  'fact.Beach': 'Beach',
  'fact.Near': 'Near',
  'fact.From the spot': 'From the spot',
  'fact.Hours': 'Hours',

  // Guide teaser
  'guide.teaserEyebrow': 'The Social Surf Guide · EN / FR',
  'guide.teaserTitle': 'Surf like a guest. Leave like family.',
  'guide.teaserText':
    'The unwritten rules, written with love — lineup etiquette, local priority, stewardship, safety, and a short documented history of surfing in Guadeloupe.',
  'guide.read': 'Read the guide',
  'guide.openAria': 'Open the Social Surf Guide, English and French',
  'guide.shortVersion': 'The short version: ',
  'guide.short':
    'Closest to the peak has priority · No drop-ins, no snaking · Paddle wide · Watch a set first · Say bonjour · Leave it cleaner · Know your limits',
  'guide.hl1.label': 'Lineup etiquette',
  'guide.hl1.text': 'Closest to the peak has priority. No drop-ins, no snaking.',
  'guide.hl2.label': 'Local priority',
  'guide.hl2.text': 'Respect earned, waves shared. Say bonjour.',
  'guide.hl3.label': 'Stewardship',
  'guide.hl3.text': 'Leave it cleaner than you found it.',
  'guide.hl4.label': 'Safety',
  'guide.hl4.text': 'Know your limits, watch a set first.',

  // Surf reports
  'reports.eyebrow': 'Surf Reports · Live conditions',
  'reports.title': 'How is it right now?',
  'reports.tipBefore': 'Tip: say or type',
  'reports.tipExample': '“surf report Le Moule”',
  'reports.tipAfter': 'in search below.',
  'reports.fullForecast': 'Full forecast',
  'reports.loading': 'Loading…',
  'reports.unavailable': 'Conditions unavailable',
  'reports.checking': 'Checking the ocean…',
  'reports.swell': 'Swell {h} m @ {p}s',
  'reports.from': ' from {dir}',
  'reports.water': ' · Water {t}°C',
  'reports.note':
    'Open-Meteo marine snapshot — tap a spot for the full forecast. Always check the lineup before paddling out.',
  'reports.pageTitle': 'Surf Reports',

  // Forum
  'forum.eyebrow': 'The Forum · Community',
  'forum.title': 'Speak your truth.',
  'forum.intro':
    "Board rentals, today's conditions, spot stories and surf history, etiquette, gear, meetups — no account wall, just your name and your voice.",
  'forum.join': 'Join the forum',
  'forum.open': 'The forum is open — tap to see the latest threads.',
  'forum.loadingThreads': 'Loading threads…',
  'forum.reply': 'reply',
  'forum.replies': 'replies',
  'forum.by': 'by {name}',
  'forum.pageTitle': 'The Forum',
  'forum.startThread': 'Start a thread',
  'forum.yourName': 'Your name',
  'forum.topic': 'Topic',
  'forum.threadTitlePlaceholder': "Thread title — e.g. 7'0 funboard for rent near Le Moule, €12/day",
  'forum.threadTitle': 'Thread title',
  'forum.messagePlaceholder': "Say it like you'd say it on the beach…",
  'forum.message': 'Message',
  'forum.pinned': 'Pinned',
  'forum.replyAs': 'Reply as {name}…',
  'forum.replyNeedName': 'Add your name above, then reply…',
  'forum.replyAria': 'Reply',
  'topic.board-rentals': 'Board Rentals',
  'topic.conditions': "Today's Conditions",
  'topic.spot-stories': 'Spot Stories & History',
  'topic.etiquette': 'Etiquette & Guide',
  'topic.gear': 'Gear Sale / Rent',
  'topic.meetups': 'Meetups',

  // Voice search
  'forum.headerIntro': 'Speak your truth. Board rentals, conditions, spot stories, gear, meetups — no account, just your name and your voice. Respect the lineup, here like out there. New here? Read the',
  'forum.guideLink': 'Social Surf Guide',
  'forum.first': 'first.',
  'forum.allTopics': 'All topics',
  'forum.posting': 'Posting…',
  'forum.postThread': 'Post thread',
  'forum.loadingConversation': 'Loading the conversation…',
  'forum.empty': 'Nothing here yet — be the first voice in this topic.',
  'forum.loadError': 'The forum could not load just now. Refresh in a moment.',
  'forum.footer': 'Free voice, real names, respect for spots and people. Spam gets removed.',
  'forum.justNow': 'just now',
  'reports.current': 'Current Conditions',
  'reports.extended': 'Extended Forecast',
  'reports.placeholder': 'Enter surf spot or location...',
  'voice.unsupported': "Voice search isn't supported in this browser",
  'voice.start': 'Start voice search',
  'voice.stop': 'Stop voice search',
} as const;

export type I18nKey = keyof typeof en;

const fr: Record<I18nKey, string> = {
  'nav.home': 'Accueil',
  'nav.map': 'Carte Surf / Services',
  'nav.feeds': 'Flux',
  'nav.reports': 'Rapports de surf',
  'nav.directory': 'Annuaire',
  'nav.guide': 'Guide du surf',
  'nav.forum': 'Forum',
  'nav.marketplace': 'Marketplace',
  'nav.dashboard': 'Tableau de bord',
  'nav.admin': 'Admin',
  'nav.soon': 'Bientôt',
  'nav.login': 'Connexion / Inscription',
  'nav.signOut': 'Se déconnecter',
  'nav.menu': 'Menu',
  'nav.hideHeader': "Masquer l'en-tête",
  'nav.showHeader': "Afficher l'en-tête",
  'nav.language': 'Langue',
  'footer.tagline': 'construit pour les gens et les amoureux des vagues',

  'home.tagline':
    "Le surf est l'un des trésors magiques que ce monde a à offrir. Plonge dedans et fais-en partie.",
  'home.scrollCue': 'Fais défiler pour explorer la scène surf de Guadeloupe',
  'home.exploreMap': 'Explorer la Guadeloupe',
  'home.placesPull': 'Des lieux qui t’attirent',
  'home.placesPullAria': 'Faire défiler vers les lieux qui t’attirent',
  'map.gestureHint': 'Utilisez deux doigts pour déplacer la carte',

  'search.listening': 'Écoute…',
  'search.placeholder': 'Chercher des vidéos, ou « surf report Le Moule »...',
  'search.aria': 'Chercher des vidéos de surf, ou surf report plus un spot',
  'search.clear': 'Effacer la recherche',
  'search.pressEnterReport': 'Appuie sur Entrée pour le rapport de surf',
  'search.pressEnterReportFor': 'Appuie sur Entrée pour le rapport de surf de {spot}.',
  'search.searchingFor': 'Recherche de « {q} »…',
  'search.resultsFor': '{count} résultat(s) pour « {q} »',
  'search.searchingVideos': 'Recherche de vidéos de surf…',
  'search.error': 'La recherche a rencontré un souci ({error}). Réessaie dans un instant.',
  'search.noResults': 'Aucune vidéo de surf trouvée pour « {q} ». Essaie autre chose.',
  'feed.local': 'Local',
  'feed.global': 'Global',
  'feed.feelGood': 'Feel Good',
  'feed.curated': 'Sélection quotidienne • Bientôt plus',
  'feed.today': "Aujourd'hui",
  'feed.yesterday': 'Hier',
  'feed.earlier': 'Plus tôt',
  'feed.post': 'publication',
  'feed.posts': 'publications',
  'feed.openArticle': "Ouvrir l'article",
  'article.close': "Fermer l'article",
  'article.readOriginal': "Lire l'original",

  'dir.eyebrow': "L'annuaire",
  'dir.title': 'Des lieux qui t’attirent',
  'dir.intro':
    'Plages, cafés, locations de planches et hébergements autour des breaks de Guadeloupe — chaque lieu avec son histoire. Touche-en un pour plonger dedans.',
  'dir.exploreFull': "Explorer tout l'annuaire",
  'dir.searchPlaceholder': 'Chercher plages, cafés, locations, quartiers… essaie « Moule » ou « café »',
  'dir.searchAria': "Chercher dans l'annuaire",
  'dir.clearSearch': "Effacer la recherche dans l'annuaire",
  'dir.all': 'Tout',
  'dir.noMatch': 'Rien dans notre annuaire ne correspond encore.',
  'dir.noMatchHint': 'Essaie une plage, un lieu comme Le Moule, ou une catégorie — ou efface la recherche.',
  'dir.showEverything': 'Tout afficher',
  'dir.seeAll': "Voir les {count} lieux de l'annuaire",
  'dir.openFull': "Ouvrir tout l'annuaire",
  'dir.keepScrolling': 'Continue de défiler pour le flux ↓',
  'dir.place': 'lieu',
  'dir.places': 'lieux',
  'dir.forQuery': 'pour « {q} »',
  'dir.pageEyebrow': "La Guadeloupe d'abord",
  'dir.pageTitle': 'Des lieux qui t’attirent.',
  'dir.pageIntro':
    '{spots} plages et breaks, et les cafés, restaurants, boutiques, locations et hébergements autour — {total} lieux, chacun avec son histoire. Parcours les images, ou cherche et obtiens une réponse rapide de notre annuaire.',
  'dir.back': 'Annuaire',
  'dir.photoSoon': 'Photo bientôt',
  'dir.story': "L'histoire",
  'dir.storyCredit': "Histoire : rédaction SurfHub, à partir des données locales de l'annuaire",
  'dir.placeholderNote': "Nous préférons montrer un visuel d'attente plutôt que la photo de quelqu'un d'autre.",
  'dir.goodToKnow': 'Bon à savoir',
  'dir.website': 'Site web',
  'dir.seeOnMap': 'Le voir sur la carte SurfHub',
  'dir.directions': 'Itinéraire',
  'dir.etiquette': 'Étiquette du line-up — le Guide Social du Surf',
  'dir.lowKey': 'Spot discret — pas de pin ici, exprès. Demande aux locaux, avance doucement.',
  'dir.nearby': "À proximité dans l'annuaire",
  'dir.fromSpot': 'depuis {spot}',
  'cat.surf-spot': 'Plages & Spots',
  'cat.cafe': 'Cafés & Snacks',
  'cat.restaurant': 'Restaurants & Bars',
  'cat.surf-shop': 'Surf Shops & Écoles',
  'cat.board-rental': 'Location de planches',
  'cat.lodging': 'Hébergements',
  'cat.grocery': 'Épiceries',
  'cat.gas-station': 'Essence',
  'cat.parking': 'Parking',
  'fact.Wave': 'Vague',
  'fact.Level': 'Niveau',
  'fact.Best season': 'Meilleure saison',
  'fact.Swell': 'Houle',
  'fact.Wind': 'Vent',
  'fact.Watch out': 'Attention',
  'fact.Beach': 'Plage',
  'fact.Near': 'Près de',
  'fact.From the spot': 'Depuis le spot',
  'fact.Hours': 'Horaires',

  'guide.teaserEyebrow': 'Le Guide Social du Surf · FR / EN',
  'guide.teaserTitle': 'Surfe comme un invité. Pars comme la famille.',
  'guide.teaserText':
    "Les règles non écrites, écrites avec amour — étiquette du line-up, priorité locale, soin du lieu, sécurité, et une courte histoire documentée du surf en Guadeloupe.",
  'guide.read': 'Lire le guide',
  'guide.openAria': 'Ouvrir le Guide Social du Surf, français et anglais',
  'guide.shortVersion': 'La version courte : ',
  'guide.short':
    "Priorité au plus proche du pic · Pas de drop-in, pas de snake · Rame au large · Observe une série d'abord · Dis bonjour · Laisse plus propre · Connais tes limites",
  'guide.hl1.label': 'Étiquette du line-up',
  'guide.hl1.text': 'Priorité au plus proche du pic. Pas de drop-in, pas de snake.',
  'guide.hl2.label': 'Priorité locale',
  'guide.hl2.text': 'Respect mérité, vagues partagées. Dis bonjour.',
  'guide.hl3.label': 'Soin du lieu',
  'guide.hl3.text': "Laisse-le plus propre que tu ne l'as trouvé.",
  'guide.hl4.label': 'Sécurité',
  'guide.hl4.text': "Connais tes limites, observe une série d'abord.",

  'reports.eyebrow': 'Rapports de surf · Conditions en direct',
  'reports.title': "Comment c'est, là, maintenant ?",
  'reports.tipBefore': 'Astuce : dis ou tape',
  'reports.tipExample': '« surf report Le Moule »',
  'reports.tipAfter': 'dans la recherche ci-dessous.',
  'reports.fullForecast': 'Prévisions complètes',
  'reports.loading': 'Chargement…',
  'reports.unavailable': 'Conditions indisponibles',
  'reports.checking': "On vérifie l'océan…",
  'reports.swell': 'Houle {h} m @ {p}s',
  'reports.from': ' de {dir}',
  'reports.water': ' · Eau {t}°C',
  'reports.note':
    "Instantané marin Open-Meteo — touche un spot pour les prévisions complètes. Vérifie toujours le line-up avant de ramer.",
  'reports.pageTitle': 'Rapports de surf',

  'forum.eyebrow': 'Le Forum · Communauté',
  'forum.title': 'Dis ta vérité.',
  'forum.intro':
    "Location de planches, conditions du jour, histoires de spots et histoire du surf, étiquette, matériel, rencontres — pas de mur de compte, juste ton nom et ta voix.",
  'forum.join': 'Rejoindre le forum',
  'forum.open': 'Le forum est ouvert — touche pour voir les derniers fils.',
  'forum.loadingThreads': 'Chargement des fils…',
  'forum.reply': 'réponse',
  'forum.replies': 'réponses',
  'forum.by': 'par {name}',
  'forum.pageTitle': 'Le Forum',
  'forum.startThread': 'Lancer un fil',
  'forum.yourName': 'Ton nom',
  'forum.topic': 'Sujet',
  'forum.threadTitlePlaceholder': 'Titre du fil — ex. funboard 7’0 à louer près du Moule, 12 €/jour',
  'forum.threadTitle': 'Titre du fil',
  'forum.messagePlaceholder': "Dis-le comme tu le dirais sur la plage…",
  'forum.message': 'Message',
  'forum.pinned': 'Épinglé',
  'forum.replyAs': 'Répondre en tant que {name}…',
  'forum.replyNeedName': "Ajoute ton nom ci-dessus, puis réponds…",
  'forum.replyAria': 'Répondre',
  'topic.board-rentals': 'Location de planches',
  'topic.conditions': "Conditions du jour",
  'topic.spot-stories': 'Histoires de spots & Histoire',
  'topic.etiquette': 'Étiquette & Guide',
  'topic.gear': 'Matériel vente / location',
  'topic.meetups': 'Rencontres',

  'forum.headerIntro': "Dis ta vérité. Location de planches, conditions, histoires de spots, matériel, rencontres — pas de compte, juste ton nom et ta voix. Respecte le line-up, ici comme là-bas. Nouveau ici ? Lis d'abord le",
  'forum.guideLink': 'Guide Social du Surf',
  'forum.first': '.',
  'forum.allTopics': 'Tous les sujets',
  'forum.posting': 'Publication…',
  'forum.postThread': 'Publier le fil',
  'forum.loadingConversation': 'Chargement de la conversation…',
  'forum.empty': 'Rien ici pour le moment — sois la première voix de ce sujet.',
  'forum.loadError': "Le forum n'a pas pu se charger. Actualise dans un instant.",
  'forum.footer': 'Voix libre, vrais noms, respect des spots et des gens. Le spam est supprimé.',
  'forum.justNow': "à l'instant",
  'reports.current': 'Conditions actuelles',
  'reports.extended': 'Prévisions étendues',
  'reports.placeholder': 'Entre un spot ou un lieu...',
  'voice.unsupported': "La recherche vocale n'est pas prise en charge par ce navigateur",
  'voice.start': 'Démarrer la recherche vocale',
  'voice.stop': 'Arrêter la recherche vocale',
};

const dictionaries: Record<Lang, Record<I18nKey, string>> = { en, fr };

export function translate(
  lang: Lang,
  key: I18nKey,
  vars?: Record<string, string | number>,
): string {
  let s: string = dictionaries[lang][key] ?? en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  }
  return s;
}

/** First supported language in the browser's preference list wins. */
export function detectBrowserLang(): Lang {
  if (typeof navigator === 'undefined') return 'en';
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const p of prefs) {
    const base = p?.toLowerCase().split('-')[0];
    if (base === 'fr') return 'fr';
    if (base === 'en') return 'en';
  }
  return 'en';
}

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: I18nKey, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (key, vars) => translate('en', key, vars),
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  // SSR/first paint is English; the effect immediately applies the
  // stored choice or the browser's preferred language.
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    let initial: Lang;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      initial = stored === 'fr' || stored === 'en' ? stored : detectBrowserLang();
    } catch {
      initial = detectBrowserLang();
    }
    setLangState(initial);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode — choice still applies for the session */
    }
  }, []);

  const t = useCallback(
    (key: I18nKey, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang],
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

/** Inline translated string — usable inside server components too. */
export function T({
  k,
  vars,
}: {
  k: I18nKey;
  vars?: Record<string, string | number>;
}) {
  const { t } = useLanguage();
  return <>{t(k, vars)}</>;
}

/** Small bare FR|EN toggle, matching the header's minimal look. */
export function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useLanguage();
  return (
    <div
      className={`flex items-center text-xs font-bold tracking-wider ${className}`}
      role="group"
      aria-label={t('nav.language')}
    >
      {(['fr', 'en'] as Lang[]).map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className="opacity-40">|</span>}
          <button
            onClick={() => setLang(l)}
            aria-pressed={lang === l}
            className={`px-1.5 py-2 uppercase transition-opacity ${
              lang === l ? 'opacity-100 underline underline-offset-4' : 'opacity-50 hover:opacity-90'
            }`}
          >
            {l}
          </button>
        </span>
      ))}
    </div>
  );
}
