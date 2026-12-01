import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { GeminiGenerationError, extractNoteFromFile } from '@/lib/gemini';

export const maxDuration = 25;

const MAX_FILE_BYTES = 3.5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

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

    const formData = await request.formData().catch(() => null);
    const file = formData?.get('file');

    if (!file || typeof file === 'string') {
      return errorResponse(400, 'BERKAS_TIDAK_VALID', 'Pilih foto atau file PDF catatan dulu.');
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return errorResponse(
        400,
        'FORMAT_TIDAK_DIDUKUNG',
        'Format harus JPG, PNG, WebP, PDF, atau TXT/MD.'
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return errorResponse(
        400,
        'BERKAS_TERLALU_BESAR',
        'Ukuran file maksimal 3,5 MB supaya prosesnya tetap cepat.'
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64Data = buffer.toString('base64');
    const text = await extractNoteFromFile({
      base64Data,
      mimeType: file.type,
    });

    return NextResponse.json({ text }, { status: 200 });
  } catch (err) {
    if (err instanceof GeminiGenerationError) {
      return errorResponse(502, 'AI_GAGAL', err.pesan);
    }
    console.error('[api/extract] Error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'Gagal membaca berkas catatan.');
  }
}
