import { NextResponse } from 'next/server';
import { readJson, writeJson } from '@/lib/store';
import { PendingItem, scoreContent } from '@/lib/curate/criteria';
import { buildIgQueueItem } from '@/lib/curate/ig-ingest';


interface QueueData {
  pending: PendingItem[];
  approved: PendingItem[];
  rejected: PendingItem[];
}

// GET: Fetch pending items
export async function GET() {
  try {
    const queue = await readJson<QueueData>('queue.json', { pending: [], approved: [], rejected: [] });
    
    return NextResponse.json({
      pending: queue.pending.sort((a, b) => b.autoScore - a.autoScore), // Highest score first
      counts: {
        pending: queue.pending.length,
        approved: queue.approved.length,
        rejected: queue.rejected.length,
      },
    }, {
      headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
    });
  } catch (error) {
    // Return empty queue if file doesn't exist
    return NextResponse.json({
      pending: [],
      counts: { pending: 0, approved: 0, rejected: 0 },
    });
  }
}

// POST: Add new item to pending queue
export async function POST(request: Request) {
  try {
    const body = await request.json();
    // Instagram posts: enrich via curated-embeds ingest (fresh oEmbed
    // thumbnail, classification, auto-score) when metadata is thin.
    const igItem =
      body.source === 'instagram' && body.url
        ? await buildIgQueueItem(body).catch(() => null)
        : null;
    const newItem: PendingItem = igItem ?? {
      id: `queue-${Date.now()}`,
      source: body.source,
      url: body.url,
      title: body.title,
      content: body.content,
      creator: body.creator,
      location: body.location,
      feed: body.feed,
      type: body.type,
      image: body.image,
      videoUrl: body.videoUrl,
      videoType: body.videoType,
      originalPublishedAt: body.originalPublishedAt
        ? body.originalPublishedAt.includes('T')
          ? body.originalPublishedAt
          : body.originalPublishedAt + 'T12:00:00.000Z'
        : undefined,
      autoScore: body.autoScore || scoreContent({ title: body.title || '', content: body.content || '', creator: body.creator, location: body.location, videoUrl: body.videoUrl } as PendingItem, body.feed || 'feelgood'),
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };
    
    // Read existing queue
    const queue = await readJson<QueueData>('queue.json', { pending: [], approved: [], rejected: [] });
    
    // Add to pending
    if (!queue.pending.some((i) => i.id === newItem.id) &&
        !queue.approved.some((i) => i.id === newItem.id)) {
      queue.pending.push(newItem);
    }
    
    // Write back
    await writeJson('queue.json', queue);
    
    return NextResponse.json({ success: true, item: newItem });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add item' }, { status: 500 });
  }
}