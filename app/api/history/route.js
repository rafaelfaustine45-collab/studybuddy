import { NextResponse } from 'next/server';
import { getServerSupabaseClient } from '@/lib/supabase/server';
import {
  generateTitleFromNote,
  normalizeOptions,
  stripHtml,
  validateAndSanitizeStudyResult,
  validateNoteInput,
} from '@/lib/validation';

const MAX_HISTORY_ITEMS = 50;

function errorResponse(status, kode, pesan) {
  return NextResponse.json({ error: { kode, pesan } }, { status });
}

export async function GET() {
  try {
    const supabase = await getServerSupabaseClient();
    if (!supabase) {
      return errorResponse(
        401,
        'BELUM_LOGIN',
        'Masuk dengan Google dulu untuk melihat riwayat belajarmu.'
      );
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return errorResponse(
        401,
        'BELUM_LOGIN',
        'Sesimu berakhir. Masuk lagi untuk melihat riwayat.'
      );
    }

    const { data, error } = await supabase
      .from('study_sets')
      .select('id, judul, mapel, jenjang, dibuat_pada, quiz_attempts(skor, total, dibuat_pada)')
      .order('dibuat_pada', { ascending: false })
      .limit(MAX_HISTORY_ITEMS);

    if (error) {
      console.error('[api/history GET] Supabase error:', error.message);
      return errorResponse(500, 'SERVER_ERROR', 'Gagal memuat riwayat belajar.');
    }

    const items = (data || []).map((row) => {
      const attempts = Array.isArray(row.quiz_attempts) ? row.quiz_attempts : [];
      const sorted = [...attempts].sort(
        (a, b) => new Date(b.dibuat_pada) - new Date(a.dibuat_pada)
      );
      return {
        id: row.id,
        judul: row.judul,
        mapel: row.mapel,
        jenjang: row.jenjang,
        dibuat_pada: row.dibuat_pada,
        skor_terakhir: sorted[0] || null,
        jumlah_kuis: attempts.length,
      };
    });

    return NextResponse.json({
      items,
      total: items.length,
      maxItems: MAX_HISTORY_ITEMS,
    });
  } catch (err) {
    console.error('[api/history GET] Unexpected error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'Gagal memuat riwayat belajar.');
  }
}

export async function POST(request) {
  try {
    const supabase = await getServerSupabaseClient();
    if (!supabase) {
      return errorResponse(
        401,
        'BELUM_LOGIN',
        'Login Google belum aktif di konfigurasi server.'
      );
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return errorResponse(
        401,
        'BELUM_LOGIN',
        'Sesimu berakhir. Masuk lagi untuk menyimpan riwayat.'
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return errorResponse(400, 'INPUT_TIDAK_VALID', 'Data riwayat tidak valid.');
    }

    const noteValidation = validateNoteInput(body?.catatan);
    if (!noteValidation.valid) {
      return errorResponse(
        noteValidation.status,
        noteValidation.kode,
        noteValidation.pesan
      );
    }

    const resultCheck = validateAndSanitizeStudyResult(body?.hasil);
    if (!resultCheck.valid) {
      return errorResponse(400, 'INPUT_TIDAK_VALID', 'Format hasil belajar tidak valid.');
    }

    const { count, error: countError } = await supabase
      .from('study_sets')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id);

    if (countError) {
      console.error('[api/history POST] Count error:', countError.message);
      return errorResponse(500, 'SERVER_ERROR', 'Gagal memeriksa batas riwayat.');
    }

    if ((count || 0) >= MAX_HISTORY_ITEMS) {
      return errorResponse(
        400,
        'RIWAYAT_PENUH',
        `Riwayat belajarmu sudah penuh (maksimal ${MAX_HISTORY_ITEMS}). Hapus salah satu riwayat lama dulu ya.`
      );
    }

    const options = normalizeOptions(body);
    const cleanJudul =
      typeof body?.judul === 'string' && stripHtml(body.judul)
        ? stripHtml(body.judul).slice(0, 100)
        : generateTitleFromNote(body.catatan, options.mapel);

    const { data: inserted, error: insertError } = await supabase
      .from('study_sets')
      .insert({
        user_id: user.id,
        judul: cleanJudul,
        mapel: options.mapel,
        jenjang: options.jenjang,
        catatan: body.catatan.trim(),
        hasil: resultCheck.data,
      })
      .select('id, judul, mapel, jenjang, dibuat_pada')
      .single();

    if (insertError) {
      console.error('[api/history POST] Insert error:', insertError.message);
      return errorResponse(500, 'SERVER_ERROR', 'Gagal menyimpan ke riwayat.');
    }

    return NextResponse.json({ item: inserted }, { status: 201 });
  } catch (err) {
    console.error('[api/history POST] Unexpected error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'Gagal menyimpan ke riwayat.');
  }
}
