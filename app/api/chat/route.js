import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { normalizeOptions, stripHtmlPreserveNewlines } from '@/lib/validation';
import { GeminiGenerationError, chatWithStudyBuddy } from '@/lib/gemini';

export const maxDuration = 25;

const MAX_CHAT_TURNS = 20;
const MAX_MESSAGE_CHARS = 4000;
const MAX_IMAGE_BASE64_CHARS = 4_100_000; // ~3 MB gambar (aman di bawah batas 4,5 MB Vercel)
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

function errorResponse(status, kode, pesan) {
  return NextResponse.json({ error: { kode, pesan } }, { status });
}

export async function POST(request) {
  try {
    const clientIp = getClientIp(request);
    const rate = checkRateLimit(`chat:${clientIp}`, Date.now(), undefined, 25);
    if (!rate.allowed) {
      return errorResponse(
        429,
        'TERLALU_BANYAK_PERMINTAAN',
        'Terlalu cepat mengirim pesan. Tunggu sebentar lalu coba lagi.'
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      return errorResponse(400, 'PESAN_KOSONG', 'Tulis pertanyaan atau pesanmu dulu.');
    }

    const sanitizedMessages = [];
    for (const rawMsg of body.messages.slice(-MAX_CHAT_TURNS)) {
      if (!rawMsg || (rawMsg.role !== 'user' && rawMsg.role !== 'assistant')) {
        continue;
      }
      const cleanText = stripHtmlPreserveNewlines(
        typeof rawMsg.text === 'string' ? rawMsg.text : ''
      ).slice(0, MAX_MESSAGE_CHARS);
      if (cleanText || rawMsg.hasImage) {
        sanitizedMessages.push({
          role: rawMsg.role,
          text: cleanText || (rawMsg.hasImage ? 'Tolong jelaskan atau bantu kerjakan gambar ini.' : ''),
        });
      }
    }

    if (
      sanitizedMessages.length === 0 ||
      sanitizedMessages[sanitizedMessages.length - 1].role !== 'user'
    ) {
      return errorResponse(400, 'PESAN_KOSONG', 'Tulis pesanmu dulu sebelum mengirim.');
    }

    let safeImage = null;
    if (body.image && typeof body.image === 'object') {
      const mimeType = String(body.image.mimeType || '');
      const base64Data = String(body.image.base64Data || '');
      if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
        return errorResponse(
          400,
          'FORMAT_TIDAK_DIDUKUNG',
          'Gambar harus berformat JPG, PNG, atau WebP.'
        );
      }
      if (base64Data.length > MAX_IMAGE_BASE64_CHARS || base64Data.length < 20) {
        return errorResponse(
          400,
          'BERKAS_TERLALU_BESAR',
          'Ukuran gambar maksimal 3 MB agar aman saat diunggah.'
        );
      }
      safeImage = { mimeType, base64Data };
    }

    const options = normalizeOptions(body);
    const reply = await chatWithStudyBuddy({
      messages: sanitizedMessages,
      ...options,
      image: safeImage,
    });

    return NextResponse.json({ reply }, { status: 200 });
  } catch (err) {
    if (err instanceof GeminiGenerationError) {
      return errorResponse(502, 'AI_GAGAL', err.pesan);
    }
    console.error('[api/chat] Error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'StudyBuddy AI sedang gangguan. Coba lagi sebentar.');
  }
}
