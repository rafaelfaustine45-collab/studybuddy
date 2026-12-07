import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { ALLOWED_MODES, stripHtml } from '@/lib/validation';
import { GeminiGenerationError, assistCodeWithStudyBuddy } from '@/lib/gemini';

export const maxDuration = 25;

const MAX_CODE_CHARS = 8000;
const ALLOWED_ACTIONS = new Set(['explain', 'debug', 'quiz', 'custom']);
const ALLOWED_LANGS = new Set(['web', 'js', 'python']);

function errorResponse(status, kode, pesan) {
  return NextResponse.json({ error: { kode, pesan } }, { status });
}

export async function POST(request) {
  try {
    const clientIp = getClientIp(request);
    const rate = checkRateLimit(`code:${clientIp}`, Date.now(), undefined, 20);
    if (!rate.allowed) {
      return errorResponse(
        429,
        'TERLALU_BANYAK_PERMINTAAN',
        'Terlalu sering meminta analisis kode. Tunggu sebentar lalu coba lagi.'
      );
    }

    const body = await request.json().catch(() => null);
    const rawCode = typeof body?.code === 'string' ? body.code.trim() : '';
    if (!rawCode) {
      return errorResponse(400, 'KODE_KOSONG', 'Tulis kode dulu sebelum meminta bantuan AI.');
    }
    if (rawCode.length > MAX_CODE_CHARS) {
      return errorResponse(400, 'KODE_TERLALU_PANJANG', 'Panjang kode maksimal 8.000 karakter.');
    }

    const language = ALLOWED_LANGS.has(body?.language) ? body.language : 'web';
    const action = ALLOWED_ACTIONS.has(body?.action) ? body.action : 'explain';
    const mode = ALLOWED_MODES.includes(body?.mode) ? body.mode : 'normal';
    const question = stripHtml(typeof body?.question === 'string' ? body.question : '').slice(0, 400);
    const consoleOutput = stripHtml(
      typeof body?.consoleOutput === 'string' ? body.consoleOutput : ''
    ).slice(0, 800);

    const reply = await assistCodeWithStudyBuddy({
      code: rawCode,
      language,
      action,
      question,
      consoleOutput,
      mode,
    });

    return NextResponse.json({ reply }, { status: 200 });
  } catch (err) {
    if (err instanceof GeminiGenerationError) {
      return errorResponse(502, 'AI_GAGAL', err.pesan);
    }
    console.error('[api/code-assist] Error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'Mentor coding AI sedang gangguan. Coba lagi sebentar.');
  }
}
