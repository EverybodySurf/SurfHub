/**
 * Re-cache hero pool images into public/hero/*.webp + src/data/hero-sets.ts.
 * Run after /api/hero/fetch refreshes data/hero-pool.json:
 *   node scripts/cache-hero-images.mjs
 * Requires network access to the pool image URLs; no API keys.
 * (Image conversion uses sharp if available, else stores originals.)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const pool = JSON.parse(readFileSync(join(process.cwd(), 'data/hero-pool.json'), 'utf-8'));
mkdirSync(join(process.cwd(), 'public/hero'), { recursive: true });
let sharp = null;
try { sharp = (await import('sharp')).default; } catch { console.warn('sharp not installed — storing originals'); }

const saved = [];
for (const img of pool.images) {
  if (saved.length >= 60) break;
  try {
    const res = await fetch(img.thumbnailUrl || img.url);
    if (!res.ok) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    const name = `hero-${String(saved.length).padStart(2, '0')}.webp`;
    const out = sharp
      ? await sharp(buf).resize(640, 640, { fit: 'inside' }).webp({ quality: 72 }).toBuffer()
      : buf;
    writeFileSync(join(process.cwd(), 'public/hero', name), out);
    saved.push({ file: `/hero/${name}`, alt: img.altDescription || 'Surf photography', photographer: img.photographerName || '', source: img.source || '' });
  } catch { /* skip unreachable */ }
}
const sets = Array.from({ length: 6 }, (_, s) =>
  Array.from({ length: 20 }, (_, i) => saved[(s * 10 + i) % saved.length]));
console.log(`Cached ${saved.length} images into 6 sets. Update src/data/hero-sets.ts heroSets with:`);
console.log(JSON.stringify(sets));
