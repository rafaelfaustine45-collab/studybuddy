import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { normalizeOptions, stripHtml, validateNoteInput } from '@/lib/validation';
import { GeminiGenerationError, answerTutorQuestion } from '@/lib/gemini';

export const maxDuration = 25;

function errorResponse(status, kode, pesan) {
  return NextResponse.json({ error: { kode, pesan } }, { status });
}

export async function POST(request) {
  try {
    const rate = checkRateLimit(getClientIp(request));
    if (!rate.allowed) {
      return errorResponse(
        429,
        'TERLALU_BANYAK_PERMINTAAN',
        'Terlalu cepat. Tunggu satu menit lalu coba lagi.'
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse(400, 'INPUT_TIDAK_VALID', 'Permintaan tidak valid.');
    }

    const noteCheck = validateNoteInput(body.catatan);
    if (!noteCheck.valid) {
      return errorResponse(noteCheck.status, noteCheck.kode, noteCheck.pesan);
    }

    const pertanyaan = stripHtml(typeof body.pertanyaan === 'string' ? body.pertanyaan : '').slice(0, 400);
    if (!pertanyaan || pertanyaan.length < 3) {
      return errorResponse(400, 'PERTANYAAN_KOSONG', 'Tulis pertanyaanmu dulu ya.');
    }

    const options = normalizeOptions(body);
    const jawaban = await answerTutorQuestion({
      catatan: body.catatan.trim(),
      pertanyaan,
      ...options,
    });

    return NextResponse.json({ jawaban }, { status: 200 });
  } catch (err) {
    if (err instanceof GeminiGenerationError) {
      return errorResponse(502, 'AI_GAGAL', err.pesan);
    }
    console.error('[api/tutor] Error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'Tutor AI sedang bermasalah.');
  }
}
