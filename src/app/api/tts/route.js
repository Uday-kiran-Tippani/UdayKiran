import { NextResponse } from 'next/server';

export const runtime = 'edge';

// Converts raw base64 16-bit signed linear PCM (24kHz mono) into a standard WAV byte array
// so EVERY browser & device plays the exact same studio Ultron voice identically.
function pcmBase64ToWav(base64, sampleRate = 24000) {
  const binary = atob(base64);
  const pcmLen = binary.length;
  const wav = new ArrayBuffer(44 + pcmLen);
  const view = new DataView(wav);
  const bytes = new Uint8Array(wav);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcmLen, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, 'data');
  view.setUint32(40, pcmLen, true);

  for (let i = 0; i < pcmLen; i++) {
    bytes[44 + i] = binary.charCodeAt(i);
  }
  return wav;
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const raw = String(body?.text || '').replace(/\s+/g, ' ').trim();
    if (!raw) {
      return NextResponse.json({ error: 'Missing text' }, { status: 400 });
    }
    // Trim cleanly to <= 300 chars at a sentence boundary for faster WAV synthesis
    const text =
      raw.length <= 300
        ? raw
        : (raw.slice(0, 300).match(/^.*[.!?]/)?.[0] || raw.slice(0, 300)).trim();

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      return NextResponse.json({ error: 'TTS not configured' }, { status: 503 });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  // Charon = deep, calm, resonant baritone — identical across ALL devices
                  voiceName: 'Charon',
                },
              },
            },
          },
        }),
      }
    ).finally(() => clearTimeout(timeoutId));

    if (!res.ok) {
      return NextResponse.json({ error: 'TTS upstream failed' }, { status: 502 });
    }

    const data = await res.json();
    const inline = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inline?.data) {
      return NextResponse.json({ error: 'No audio returned' }, { status: 502 });
    }

    const wavBuffer = pcmBase64ToWav(inline.data, 24000);
    return new NextResponse(wavBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/wav',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    return NextResponse.json({ error: 'TTS failed' }, { status: 500 });
  }
}
