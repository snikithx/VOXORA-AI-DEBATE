import { config } from 'hatchable';

export const access = 'user';
export const methods = ['POST'];

function base64ToBytes(value) {
  const clean = String(value || '').replace(/^data:[^,]+,/, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export default async function(req, res) {
  try {
    const body = req.body || {};
    const audioB64 = typeof body.audioB64 === 'string' ? body.audioB64 : '';
    const mimeType = String(body.mimeType || 'audio/webm').split(';')[0].toLowerCase();
    const filename = String(body.filename || 'voxora-argument.webm').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0,100);
    const language = String(body.language || 'en').slice(0,8);
    const prompt = String(body.prompt || '').slice(0,400);
    const mobile = body.mobile === true;
    if (!audioB64) return res.status(400).json({error:'No recorded audio was received.'});
    if (audioB64.length > 18_000_000) return res.status(413).json({error:'This recording is too long. Please submit a shorter argument.'});
    const allowed = new Set(['audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/x-wav']);
    if (!allowed.has(mimeType)) return res.status(400).json({error:'Unsupported audio format: '+mimeType});
    const bytes = base64ToBytes(audioB64);
    if (bytes.byteLength < 1000) return res.status(400).json({error:'The recording is too short or empty. Please speak and try again.'});
    const key = await config.get('GROQ_API_KEY');
    if (!key) return res.status(503).json({error:'Speech transcription is not configured.'});
    const encoder = new TextEncoder();
    const buildBody = (model, boundary) => {
      const parts = [];
      const field = (name, value) => {
        parts.push(encoder.encode('--' + boundary + '\r\nContent-Disposition: form-data; name="' + name + '"\r\n\r\n' + String(value) + '\r\n'));
      };
      parts.push(encoder.encode('--' + boundary + '\r\nContent-Disposition: form-data; name="file"; filename="' + filename + '"\r\nContent-Type: ' + mimeType + '\r\n\r\n'));
      parts.push(bytes);
      parts.push(encoder.encode('\r\n'));
      field('model', model);
      field('response_format', 'json');
      field('temperature', '0');
      if (/^[a-z]{2}$/.test(language)) field('language', language);
      if (prompt) field('prompt', prompt);
      parts.push(encoder.encode('--' + boundary + '--\r\n'));
      const totalLength = parts.reduce((sum, part) => sum + part.byteLength, 0);
      const out = new Uint8Array(totalLength);
      let offset = 0;
      for (const part of parts) { out.set(part, offset); offset += part.byteLength; }
      return out;
    };
    // Desktop: exactly one model, as before. Mobile: falls back to the faster turbo model if the first one
    // is rate-limited or failing (Groq quotas are per model).
    const models = mobile ? ['whisper-large-v3', 'whisper-large-v3-turbo'] : ['whisper-large-v3'];
    let lastStatus = 0;
    for (const model of models) {
      const boundary = '----VOXORAFormBoundary' + Date.now().toString(16);
      const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method:'POST',
        headers:{Authorization:'Bearer '+key, 'Content-Type':'multipart/form-data; boundary=' + boundary},
        body:buildBody(model, boundary),
        signal:AbortSignal.timeout(mobile ? 40000 : 60000)
      }).catch((error) => { console.error('VOXORA transcription network error', model, error?.message); return null; });
      if (!response) { lastStatus = 502; continue; }
      if (!response.ok) {
        const detail = await response.text();
        console.error('VOXORA transcription provider failure', model, response.status, detail.slice(0,400));
        lastStatus = response.status;
        if (response.status === 429 || response.status >= 500) continue;
        break;
      }
      const data = await response.json();
      const transcript = String(data.text || '').trim();
      if (!transcript) return res.status(422).json({error:'No clear speech was detected. Please check your microphone and try again.'});
      return res.json({transcript, model, language:data.language || language});
    }
    if (lastStatus === 429) return res.status(429).json({error:'The speech transcription provider is rate-limited right now. Your recording is preserved; please retry shortly.'});
    return res.status(502).json({error:'Speech transcription is temporarily unavailable. Your recording is preserved; please retry.'});
  } catch (error) {
    console.error('VOXORA transcription error', error?.message);
    return res.status(502).json({error:'Could not transcribe this recording. Please try again.'});
  }
}
