import { NextResponse } from 'next/server';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Server transcription door: bypasses iOS Safari SpeechRecognition, whose
// second session in a page reliably registers nothing (Luis, 2026-12-30).
// Uses existing GOOGLE_GENAI_API_KEY; 501 when absent so client falls back.
const MODELS = ['gemini-flash-latest', 'gemini-2.0-flash'];
export async function POST(req: Request) {
  const key = process.env.GOOGLE_GENAI_API_KEY;
  if (!key) return NextResponse.json({ error: 'transcription_unavailable' }, { status: 501 });
  const form = await req.formData().catch(() => null);
  const audio = form?.get('audio');
  const lang = String(form?.get('lang') || 'en-US');
  if (!(audio instanceof Blob) || audio.size < 1000) return NextResponse.json({ error: 'no_audio' }, { status: 400 });
  if (audio.size > 4_000_000) return NextResponse.json({ error: 'too_large' }, { status: 413 });
  const mime = (audio.type || 'audio/mp4').split(';')[0];
  const data = Buffer.from(await audio.arrayBuffer()).toString('base64');
  const prompt = `Transcribe this short voice search verbatim. Language hint: ${lang}. It may say "surf report" plus a surf spot name — Guadeloupe (e.g. Le Moule, Petit Havre, Port Louis, Anse Bertrand, Le Helleux) or a famous world break (e.g. Trestles, Pipeline, Mavericks, Bells Beach, Uluwatu). Output ONLY the transcript, no quotes or explanation. If there is no intelligible speech, output exactly: EMPTY`;
  for (const model of MODELS) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ parts: [{ inlineData: { mimeType: mime, data } }, { text: prompt }] }], generationConfig: { temperature: 0 } }),
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) continue;
      const json: any = await res.json();
      const text = (json?.candidates?.[0]?.content?.parts ?? []).map((p: any) => p.text || '').join(' ').trim();
      if (!text || text === 'EMPTY') return NextResponse.json({ transcript: '' });
      return NextResponse.json({ transcript: text.replace(/^["']|["']$/g, '') });
    } catch { /* try next model */ }
  }
  return NextResponse.json({ error: 'transcription_failed' }, { status: 502 });
}
