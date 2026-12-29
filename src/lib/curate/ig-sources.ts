/**
 * Instagram source registry — the accounts SurfHub curates from.
 *
 * Adding an account is one entry here (or via the admin Sources UI, which
 * persists to sources.json in Blob). `verified` means a human confirmed the
 * handle resolves to the intended account; discovery suggestions land in
 * the curation queue unverified and only join this registry after approval.
 * See docs/ig-feed-system.md.
 */
import type { FeedType } from './criteria';

export interface IgSource {
  handle: string; // without @
  label: string;
  feed: FeedType;
  kind: 'local-creative' | 'local-business' | 'pro-surfer' | 'organization' | 'photographer';
  verified: boolean;
  notes?: string;
}

export const igSources: IgSource[] = [
  // ── Global: WSL + tour surfers (public figures) ──────────────────────
  { handle: 'wsl', label: 'World Surf League', feed: 'global', kind: 'organization', verified: true },
  { handle: 'kellyslater', label: 'Kelly Slater', feed: 'global', kind: 'pro-surfer', verified: false },
  { handle: 'johnjohn_florence', label: 'John John Florence', feed: 'global', kind: 'pro-surfer', verified: false },
  { handle: 'gabrielmedina', label: 'Gabriel Medina', feed: 'global', kind: 'pro-surfer', verified: false },
  { handle: 'italoferreira', label: 'Italo Ferreira', feed: 'global', kind: 'pro-surfer', verified: false },
  { handle: 'caroline_marks', label: 'Caroline Marks', feed: 'global', kind: 'pro-surfer', verified: false },
  { handle: 'griffin_cola', label: 'Griffin Colapinto', feed: 'global', kind: 'pro-surfer', verified: false },
  { handle: 'jackrobinson72', label: 'Jack Robinson', feed: 'global', kind: 'pro-surfer', verified: false },
  { handle: 'tatianawb', label: 'Tatiana Weston-Webb', feed: 'global', kind: 'pro-surfer', verified: false },
  { handle: 'mollypicklum', label: 'Molly Picklum', feed: 'global', kind: 'pro-surfer', verified: false },
  // ── Local: Guadeloupe creatives & businesses ─────────────────────────
  // Seed placeholders for Luis's local list — replace/extend via admin UI.
  // Discovery (hashtag/mention scanning) proposes new local accounts into
  // the curation queue; approval promotes them here.
  { handle: 'surfingguadeloupe', label: 'Surfing Guadeloupe (hashtag community)', feed: 'local', kind: 'organization', verified: false, notes: 'Discovery seed — verify account vs hashtag' },
];

export const igSourcesByFeed = (feed: FeedType) => igSources.filter((s) => s.feed === feed);
