import { NextResponse } from 'next/server';
import { readJson, writeJson } from '@/lib/store';


interface ContentSource {
  id: string;
  type: 'youtube-channel' | 'instagram-account' | 'tiktok-account' | 'rss-feed' | 'hashtag';
  label: string;
  url: string;
  feed: 'feelgood' | 'local' | 'global';
  active: boolean;
  addedAt: string;
  lastFetchedAt?: string;
}

// GET: List all sources
export async function GET() {
  try {
    const sources = await readJson<ContentSource[]>('sources.json', []);
    return NextResponse.json({ sources }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return NextResponse.json({ sources: [] });
  }
}

// POST: Add a new source
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newSource: ContentSource = {
      id: `source-${Date.now()}`,
      type: body.type,
      label: body.label,
      url: body.url,
      feed: body.feed || 'feelgood',
      active: true,
      addedAt: new Date().toISOString(),
    };

    const sources = await readJson<ContentSource[]>('sources.json', []);

    sources.push(newSource);
    await writeJson('sources.json', sources);

    return NextResponse.json({ success: true, source: newSource });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add source' }, { status: 500 });
  }
}

// DELETE: Remove a source by id
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }

    let sources = await readJson<ContentSource[]>('sources.json', []);
    sources = sources.filter((s) => s.id !== id);
    await writeJson('sources.json', sources);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to remove source' }, { status: 500 });
  }
}
