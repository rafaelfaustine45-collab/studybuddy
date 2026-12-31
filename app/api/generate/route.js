import { NextResponse } from 'next/server';
import {
  MAX_PAYLOAD_BYTES,
  normalizeOptions,
  validateNoteInput,
} from '@/lib/validation';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { GeminiGenerationError, generateStudyMaterials } from '@/lib/gemini';

export const maxDuration = 25;

function errorResponse(status, kode, pesan, extraHeaders = {}) {
  return NextResponse.json(
    { error: { kode, pesan } },
    { status, headers: extraHeaders }
  );
}

export async function POST(request) {
  try {
    const contentLength = Number(request.headers.get('content-length') || 0);
    if (contentLength > MAX_PAYLOAD_BYTES) {
      return errorResponse(
        400,
        'CATATAN_TERLALU_PANJANG',
        'Catatan terlalu panjang. Bagi jadi beberapa bagian.'
      );
    }

    const clientIp = getClientIp(request);
    const rate = checkRateLimit(clientIp);
    if (!rate.allowed) {
      return errorResponse(
        429,
        'TERLALU_BANYAK_PERMINTAAN',
        'Terlalu cepat. Tunggu satu menit lalu coba lagi.',
        { 'Retry-After': String(rate.retryAfterSeconds) }
      );
    }

    let body;
    try {
      const rawText = await request.text();
      if (Buffer.byteLength(rawText, 'utf8') > MAX_PAYLOAD_BYTES) {
        return errorResponse(
          400,
          'CATATAN_TERLALU_PANJANG',
          'Catatan terlalu panjang. Bagi jadi beberapa bagian.'
        );
      }
      body = JSON.parse(rawText);
    } catch {
      return errorResponse(
        400,
        'CATATAN_KOSONG',
        'Tulis atau tempel catatan dulu.'
      );
    }

    const validation = validateNoteInput(body?.catatan);
    if (!validation.valid) {
      return errorResponse(validation.status, validation.kode, validation.pesan);
    }

    const options = normalizeOptions(body);

    const result = await generateStudyMaterials({
      catatan: body.catatan.trim(),
      ...options,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof GeminiGenerationError) {
      return errorResponse(err.status === 504 ? 502 : err.status === 503 ? 502 : err.status, err.kode === 'AI_TIMEOUT' || err.kode === 'AI_KUOTA_HABIS' ? 'AI_GAGAL' : err.kode, err.pesan);
    }

    console.error('[api/generate] Server error:', err?.message || err);
    return errorResponse(
      500,
      'SERVER_ERROR',
      'Terjadi gangguan di server. Coba lagi sebentar.'
    );
  }
}
