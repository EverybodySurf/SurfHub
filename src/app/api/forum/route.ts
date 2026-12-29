import { NextResponse } from 'next/server';
import {
  FORUM_LIMITS, cleanText, isForumTopic, looksLikeSpam, newForumId,
  readForum, writeForum,
} from '@/lib/forum';

export const dynamic = 'force-dynamic';

/**
 * Forum API — low-friction posting (name + message, no account wall).
 * Spam basics: honeypot field, length limits, link cap, per-IP rate
 * sanity (in-memory, per instance). Admin pin/delete requires the
 * FORUM_ADMIN_KEY env var via the x-forum-admin-key header; when the
 * env var is unset, admin actions are disabled (501).
 */

// Per-IP post timestamps (rate sanity; resets on redeploy).
const postLog = new Map<string, number[]>();
const RATE_MAX = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;

function rateLimited(request: Request): boolean {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const recent = (postLog.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    postLog.set(ip, recent);
    return true;
  }
  recent.push(now);
  postLog.set(ip, recent);
  return false;
}

function isAdmin(request: Request): boolean | null {
  const key = process.env.FORUM_ADMIN_KEY;
  if (!key) return null; // admin disabled
  return request.headers.get('x-forum-admin-key') === key;
}

export async function GET() {
  const data = await readForum();
  const threads = [...data.threads].sort((a, b) => {
    if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
    const aLast = a.replies[a.replies.length - 1]?.createdAt ?? a.createdAt;
    const bLast = b.replies[b.replies.length - 1]?.createdAt ?? b.createdAt;
    return bLast.localeCompare(aLast);
  });
  return NextResponse.json({ threads, adminEnabled: !!process.env.FORUM_ADMIN_KEY });
}

export async function POST(request: Request) {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const action = body?.action;

  // ── Admin actions ──────────────────────────────────────────────
  if (action === 'pin' || action === 'deleteThread' || action === 'deleteReply') {
    const admin = isAdmin(request);
    if (admin === null) {
      return NextResponse.json(
        { error: 'Admin actions are not enabled yet (FORUM_ADMIN_KEY unset)' },
        { status: 501 }
      );
    }
    if (!admin) return NextResponse.json({ error: 'Invalid admin key' }, { status: 403 });

    const data = await readForum();
    const thread = data.threads.find((t) => t.id === body.threadId);
    if (!thread) return NextResponse.json({ error: 'Thread not found' }, { status: 404 });

    if (action === 'pin') thread.pinned = !thread.pinned;
    if (action === 'deleteThread') data.threads = data.threads.filter((t) => t.id !== thread.id);
    if (action === 'deleteReply') {
      thread.replies = thread.replies.filter((r) => r.id !== body.replyId);
    }
    await writeForum(data);
    return NextResponse.json({ success: true });
  }

  // ── Public posting ─────────────────────────────────────────────
  // Honeypot: real humans never fill the hidden "website" field.
  if (typeof body?.website === 'string' && body.website.trim()) {
    return NextResponse.json({ success: true }); // silently drop bots
  }
  if (rateLimited(request)) {
    return NextResponse.json(
      { error: 'Slow down a touch — too many posts in a few minutes. Try again shortly.' },
      { status: 429 }
    );
  }

  const name = cleanText(body?.name, FORUM_LIMITS.name);
  if (!name) return NextResponse.json({ error: 'Add your name so people know who is talking' }, { status: 400 });

  const data = await readForum();

  if (action === 'thread') {
    const title = cleanText(body?.title, FORUM_LIMITS.title);
    const text = cleanText(body?.body, FORUM_LIMITS.body);
    if (!isForumTopic(body?.topic)) {
      return NextResponse.json({ error: 'Pick a topic' }, { status: 400 });
    }
    if (title.length < 4) return NextResponse.json({ error: 'Give your thread a title' }, { status: 400 });
    if (text.length < 2) return NextResponse.json({ error: 'Say a little more' }, { status: 400 });
    if (looksLikeSpam(`${title} ${text}`)) {
      return NextResponse.json({ error: 'Too many links — keep it human' }, { status: 400 });
    }
    const thread = {
      id: newForumId('th'),
      topic: body.topic,
      title,
      body: text,
      name,
      createdAt: new Date().toISOString(),
      replies: [],
    };
    data.threads.push(thread);
    await writeForum(data);
    return NextResponse.json({ success: true, thread });
  }

  if (action === 'reply') {
    const text = cleanText(body?.body, FORUM_LIMITS.reply);
    if (text.length < 2) return NextResponse.json({ error: 'Say a little more' }, { status: 400 });
    if (looksLikeSpam(text)) {
      return NextResponse.json({ error: 'Too many links — keep it human' }, { status: 400 });
    }
    const thread = data.threads.find((t) => t.id === body?.threadId);
    if (!thread) return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    const reply = {
      id: newForumId('rp'),
      name,
      body: text,
      createdAt: new Date().toISOString(),
    };
    thread.replies.push(reply);
    await writeForum(data);
    return NextResponse.json({ success: true, reply });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
