/**
 * One door for resolving a typed/spoken spot query to a known
 * Guadeloupe surf spot (Luis, 2026-12-29): voice transcription
 * turned "Port-Louis" into "POOR LOUIS" and the forecast page
 * never said which spot it had resolved to. Matching is
 * accent-insensitive, phonetic-aware for common voice mishears,
 * and edit-distance fuzzy — with explicit ambiguity so the UI
 * can offer suggestion chips instead of a silent generic result.
 */
import { guadeloupeSurfSpots, type SurfSpot } from '@/data/surf-spots-guadeloupe';

export interface SpotMatch {
  spot: SurfSpot;
  score: number; // 0..1
  how: 'exact' | 'partial' | 'fuzzy';
}

export interface SpotResolution {
  query: string;
  /** Confident single match, or null when ambiguous/unknown. */
  match: SpotMatch | null;
  /** Closest spots, best first (for suggestion chips). */
  suggestions: SpotMatch[];
  ambiguous: boolean;
}

/** Lowercase + strip accents/punctuation: "Port-Louis" → "port louis". */
export const normalizeSpotQuery = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

/**
 * Voice-transcription mishears → intended token. French place names
 * spoken to an English recognizer (and vice versa) land here.
 */
const PHONETIC_TOKENS: Record<string, string> = {
  poor: 'port', pore: 'port', pour: 'port', por: 'port', porto: 'port',
  louie: 'louis', luis: 'louis', lewis: 'louis', louise: 'louis', lui: 'louis',
  moul: 'moule', mool: 'moule', mule: 'moule',
  havre: 'havre', avre: 'havre', harbor: 'havre', harbour: 'havre',
  petit: 'petit', petty: 'petit', pete: 'petit',
  anse: 'anse', ans: 'anse', aunts: 'anse',
  bertrand: 'bertrand', bertran: 'bertrand',
  francois: 'francois', francis: 'francois', franswa: 'francois',
  helleux: 'helleux', hello: 'helleux',
  caravelle: 'caravelle', caravel: 'caravelle',
  souffleur: 'souffleur', souffler: 'souffleur',
  bananier: 'bananier', banana: 'bananier',
  perle: 'perle', pearl: 'perle',
  chaise: 'chaise', chase: 'chaise',
  gourde: 'gourde', gourd: 'gourde',
  alize: 'alize', alise: 'alize',
  salako: 'salako', salaco: 'salako',
  plombier: 'plombier', plumber: 'plombier',
  chateaux: 'chateaux', chateau: 'chateaux', shato: 'chateaux',
  station: 'station', stacion: 'station',
  saint: 'st', sainte: 'st', san: 'st',
  table: 'table', tabla: 'table',
  barque: 'barque', bark: 'barque',
};

const phonetic = (s: string) =>
  normalizeSpotQuery(s).split(' ').map((t) => PHONETIC_TOKENS[t] ?? t).join(' ');

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

const similarity = (a: string, b: string) =>
  a === b ? 1 : 1 - levenshtein(a, b) / Math.max(a.length, b.length, 1);

function scoreAgainst(query: string, candidate: string): { score: number; how: SpotMatch['how'] } {
  const q = phonetic(query);
  const c = phonetic(candidate);
  if (q === c) return { score: 1, how: normalizeSpotQuery(query) === normalizeSpotQuery(candidate) ? 'exact' : 'fuzzy' };
  if (q.length >= 3 && (c.includes(q) || q.includes(c))) {
    // Partial: "havre" → Petit Havre. Longer coverage = stronger.
    return { score: 0.8 + 0.15 * (Math.min(q.length, c.length) / Math.max(q.length, c.length)), how: 'partial' };
  }
  // Token-wise: every query token should resemble some candidate token.
  const qTokens = q.split(' ');
  const cTokens = c.split(' ');
  const tokenScore = qTokens.reduce(
    (sum, qt) => sum + Math.max(...cTokens.map((ct) => similarity(qt, ct))), 0
  ) / qTokens.length;
  const wholeScore = similarity(q, c);
  return { score: Math.max(wholeScore, tokenScore * 0.92), how: 'fuzzy' };
}

export function resolveSpot(query: string): SpotResolution {
  const scored: SpotMatch[] = guadeloupeSurfSpots
    .map((spot) => {
      const best = [spot.name, ...(spot.aliases ?? []), spot.beachName ?? '']
        .filter(Boolean)
        .map((n) => scoreAgainst(query, n))
        .sort((a, b) => b.score - a.score)[0];
      return { spot, score: best.score, how: best.how };
    })
    .sort((a, b) => b.score - a.score);

  const [top, second] = scored;
  // Below 0.65 the closest spot is a stretch (e.g. Sainte-Anne →
  // Port de St-François at 0.575): no chips, let the geocoder search
  // the original location instead of blocking it (CodeRabbit major).
  const suggestions = scored.filter((s) => s.score >= 0.65).slice(0, 4);
  const margin = top.score - (second?.score ?? 0);
  const confident =
    top.score >= 0.97 || // exact / phonetic-exact
    (top.score >= 0.78 && margin >= 0.07) ||
    (top.score >= 0.88 && margin >= 0.03);
  return {
    query,
    match: confident ? top : null,
    suggestions,
    ambiguous: !confident && suggestions.length > 0,
  };
}

/** True when the resolved name differs enough from what was asked to call out. */
export const differsFromQuery = (query: string, spotName: string) =>
  normalizeSpotQuery(query) !== normalizeSpotQuery(spotName);
