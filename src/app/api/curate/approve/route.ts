import { NextResponse } from 'next/server';
import { readJson, writeJson } from '@/lib/store';
import { PendingItem } from '@/lib/curate/criteria';


interface QueueData {
  pending: PendingItem[];
  approved: PendingItem[];
  rejected: PendingItem[];
}

// POST: Approve an item
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { itemId, reviewer } = body;
    
    // Read queue
    const queue = await readJson<QueueData>('queue.json', { pending: [], approved: [], rejected: [] });
    
    // Find item in pending
    const itemIndex = queue.pending.findIndex(i => i.id === itemId);
    if (itemIndex === -1) {
      return NextResponse.json({ error: 'Item not found in pending queue' }, { status: 404 });
    }
    
    // Move from pending to approved
    const item = queue.pending[itemIndex];
    item.status = 'approved';
    item.reviewedAt = new Date().toISOString();
    item.reviewedBy = reviewer || 'admin';
    
    queue.pending.splice(itemIndex, 1);
    queue.approved.push(item);
    
    // Write back
    await writeJson('queue.json', queue);
    
    return NextResponse.json({ success: true, item });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to approve item' }, { status: 500 });
  }
}