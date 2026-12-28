/**
 * JSON state store — Vercel Blob in production, local data/ files in dev.
 *
 * Why: Vercel's filesystem is read-only, so admin curation writes to
 * data/*.json silently vanished in production. Same pattern as SaintesMap:
 * one JSON document per collection in Blob (`surfhub/<name>`), seeded from
 * the repo's data/ file on first read. Without BLOB_READ_WRITE_TOKEN
 * (local dev) it reads/writes the data/ files exactly as before.
 */
import { readFile, writeFile } from 'fs/promises';
import { join } from 'path';

const hasBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;
const blobPath = (name: string) => `surfhub/${name}`;
const localPath = (name: string) => join(process.cwd(), 'data', name);

async function readLocal<T>(name: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(localPath(name), 'utf-8')) as T;
  } catch {
    return fallback;
  }
}

export async function readJson<T>(name: string, fallback: T): Promise<T> {
  if (hasBlob()) {
    try {
      const { list } = await import('@vercel/blob');
      const { blobs } = await list({ prefix: blobPath(name), limit: 1 });
      const blob = blobs.find((b) => b.pathname === blobPath(name));
      if (blob) {
        const res = await fetch(blob.url, { cache: 'no-store' });
        if (res.ok) return (await res.json()) as T;
      }
      // First read: seed from the repo file so existing data carries over.
      return readLocal(name, fallback);
    } catch (e) {
      console.error(`store: Blob read failed for ${name}, using local seed`, e);
      return readLocal(name, fallback);
    }
  }
  return readLocal(name, fallback);
}

export async function writeJson(name: string, data: unknown): Promise<void> {
  if (hasBlob()) {
    const { put } = await import('@vercel/blob');
    await put(blobPath(name), JSON.stringify(data, null, 2), {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return;
  }
  await writeFile(localPath(name), JSON.stringify(data, null, 2));
}
