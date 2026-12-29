/**
 * Forum topics + types — client-safe (no store/fs imports).
 * Server data door is src/lib/forum.ts.
 */

export const FORUM_TOPICS = [
  { id: 'board-rentals', label: 'Board Rentals', blurb: 'Garage boards, rentals, who has what near which break.' },
  { id: 'conditions', label: "Today's Conditions", blurb: 'Wind, swell, crowds — what did you see this morning?' },
  { id: 'spot-stories', label: 'Spot Stories & History', blurb: 'The living archive: old photos, contest flyers, first-surf stories. Feeds the Social Surf Guide history.' },
  { id: 'etiquette', label: 'Etiquette & Guide', blurb: 'Lineup questions, local priority, how we share the peak.' },
  { id: 'gear', label: 'Gear Sale / Rent', blurb: 'Boards, wetsuits, fins — buy, sell, lend.' },
  { id: 'meetups', label: 'Meetups', blurb: 'Dawn patrols, beach cleanups, surf trips, coffee after.' },
] as const;

export type ForumTopicId = (typeof FORUM_TOPICS)[number]['id'];

export interface ForumReply {
  id: string;
  name: string;
  body: string;
  createdAt: string;
}

export interface ForumThread {
  id: string;
  topic: ForumTopicId;
  title: string;
  body: string;
  name: string;
  createdAt: string;
  pinned?: boolean;
  seed?: boolean;
  replies: ForumReply[];
}

