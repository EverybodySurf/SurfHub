/**
 * Forum data — one door. All forum reads/writes go through here into
 * the shared Blob store (src/lib/store.ts, `surfhub/forum.json`),
 * seeded with Luis's opening topics on first read.
 *
 * MVP limits (known, deliberate): single JSON document with
 * read-modify-write, so simultaneous posts can race; no accounts —
 * name + message only. Admin pin/delete is gated by the
 * FORUM_ADMIN_KEY env var (unset = admin actions disabled).
 */
import { readJson, writeJson } from '@/lib/store';

export { FORUM_TOPICS } from '@/lib/forum-topics';
export type { ForumTopicId, ForumReply, ForumThread } from '@/lib/forum-topics';
import { FORUM_TOPICS, type ForumTopicId, type ForumThread } from '@/lib/forum-topics';

interface ForumData {
  threads: ForumThread[];
}

const SEED_TIME = '2026-12-28T12:00:00.000Z';
const seedThread = (
  id: string, topic: ForumTopicId, title: string, body: string
): ForumThread => ({
  id, topic, title, body, name: 'SurfHub', createdAt: SEED_TIME,
  pinned: true, seed: true, replies: [],
});

export const FORUM_SEED: ForumData = {
  threads: [
    seedThread('seed-board-rentals', 'board-rentals',
      'Got a board gathering dust? Rent it to a visiting surfer',
      'This is the place: post what you have (type, size, condition), your price per day, and which break you are near. Visiting? Post what you are looking for and when. Speak your truth — fair prices, honest condition, return it like you found it.'),
    seedThread('seed-conditions', 'conditions',
      "Today's conditions — what did you see?",
      'Drop a quick report: spot, wind, swell size, crowd, water clarity. A photo description helps. Your morning check saves someone a drive.'),
    seedThread('seed-spot-stories', 'spot-stories',
      'Contribute to the living archive: spot stories & surf history',
      'Guadeloupe surf history lives in your photos, old contest flyers, and stories — the first boards at Le Moule, Karukera Surf Club days, who surfed what when. Share them here; the best of it grows into the documented history in the Social Surf Guide (/guide). Tell it like you remember it.'),
    seedThread('seed-etiquette', 'etiquette',
      'Lineup etiquette — ask anything, no judgment',
      'Who has priority? When is it okay to paddle for the shoulder? How do you greet a new lineup? Ask here, and read the Social Surf Guide (/guide) for the short version. Respect is the whole game.'),
    seedThread('seed-gear', 'gear',
      'Gear for sale, rent, or lend',
      'Post boards, wetsuits, leashes, fins — condition, size, price, area. Keep it honest and local. No spam, no dropshipping, just surfers helping surfers.'),
    seedThread('seed-meetups', 'meetups',
      'Meetups: dawn patrols, cleanups, coffee',
      'Organize a session, a beach cleanup, a carpool to the other coast, or coffee after the surf. Post the plan, people show up.'),
  ],
};

export async function readForum(): Promise<ForumData> {
  const data = await readJson<ForumData>('forum.json', FORUM_SEED);
  if (!data || !Array.isArray(data.threads)) return FORUM_SEED;
  return data;
}

export async function writeForum(data: ForumData): Promise<void> {
  await writeJson('forum.json', data);
}

export const FORUM_LIMITS = { name: 40, title: 120, body: 2000, reply: 1000 };

export function cleanText(value: unknown, max: number): string {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max)
    : '';
}

export function looksLikeSpam(text: string): boolean {
  const urls = text.match(/https?:\/\//gi)?.length ?? 0;
  return urls > 3;
}

export function isForumTopic(value: unknown): value is ForumTopicId {
  return FORUM_TOPICS.some((t) => t.id === value);
}

export function newForumId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
