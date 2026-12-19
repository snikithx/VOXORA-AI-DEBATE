import { config } from 'hatchable';

export const access = 'user';
export const methods = ['POST'];

function splitText(text, maxLength = 700) {
  const words = text.split(/\s+/);
  const chunks = [];
  let current = '';
  for (const word of words) {
    if (!word) continue;
    const next = current ? current + ' ' + word : word;
    if (next.length > maxLength) {
      if (current) chunks.push(current);
      current = word;
    } else current = next;
  }
  if (current) chunks.push(current);
  return chunks;
}
function toBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

export default async function(req, res) {
  try {
    const body = req.body || {};
    const input = String(body.text || '').trim().slice(0, 2400);
    const gender = body.gender === 'male' ? 'male' : 'female';
    if (!input) return res.status(400).json({ error: 'Text is required.' });
    const key = await config.get('GROQ_API_KEY');
    if (!key) return res.status(503).json({ error: 'VOXORA cloud voice is not configured. Add the Groq API key in Hatchable Setup.' });
    const voice = gender === 'male' ? 'daniel' : 'hannah';
    const segments = splitText(input);
    const audioChunks = new Array(segments.length);
    let cursor = 0;
    let failed = null;
    async function worker() {
      while (!failed) {
        const index = cursor++;
        if (index >= segments.length) return;
        const upstream = await fetch('https://api.groq.com/openai/v1/audio/speech', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'canopylabs/orpheus-v1-english', input: segments[index], voice, response_format: 'wav' }),
          signal: AbortSignal.timeout(30000)
        });
        if (!upstream.ok) {
          const detail = await upstream.text().catch(() => '');
          console.error('VOXORA Orpheus TTS failure', upstream.status, detail.slice(0, 300));
          if (/requires terms acceptance|accept the terms/i.test(detail)) {
            failed = { status: 412, error: 'One-time setup needed: accept Groq Orpheus voice terms at https://console.groq.com/playground?model=canopylabs%2Forpheus-v1-english, then try the voice preview again.' };
          } else if (upstream.status === 429) failed = { status: 429, error: 'Groq voice generation is rate-limited or out of quota. Please try again later.' };
          else failed = { status: 502, error: 'Groq voice generation failed. Please try again.' };
          return;
        }
        const audio = new Uint8Array(await upstream.arrayBuffer());
        if (!audio.byteLength) { failed = { status: 502, error: 'The voice provider returned an empty audio segment.' }; return; }
        audioChunks[index] = toBase64(audio);
      }
    }
    await Promise.all(Array.from({ length: Math.min(4, segments.length) }, () => worker()));
    if (failed) return res.status(failed.status).json({ error: failed.error });
    return res.json({ chunks: audioChunks, voice, provider: 'Groq Orpheus', format: 'audio/wav' });
  } catch (error) {
    console.error('VOXORA TTS error', error?.message);
    return res.status(502).json({ error: 'Could not generate the coach voice. Please try again.' });
  }
}
