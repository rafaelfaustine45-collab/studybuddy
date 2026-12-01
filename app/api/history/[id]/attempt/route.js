import { NextResponse } from 'next/server';
import { getServerSupabaseClient } from '@/lib/supabase/server';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function errorResponse(status, kode, pesan) {
  return NextResponse.json({ error: { kode, pesan } }, { status });
}

export async function POST(request, context) {
  try {
    const { id } = await context.params;
    if (!id || !UUID_REGEX.test(id)) {
      return errorResponse(400, 'ID_TIDAK_VALID', 'ID riwayat tidak valid.');
    }

    const supabase = await getServerSupabaseClient();
    if (!supabase) {
      return errorResponse(401, 'BELUM_LOGIN', 'Masuk dulu untuk menyimpan skor.');
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return errorResponse(401, 'BELUM_LOGIN', 'Sesimu berakhir. Masuk lagi untuk menyimpan skor.');
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return errorResponse(400, 'INPUT_TIDAK_VALID', 'Data skor tidak valid.');
    }

    const skor = Number(body?.skor);
    const total = Number(body?.total);
    if (
      !Number.isInteger(total) ||
      total < 1 ||
      total > 20 ||
      !Number.isInteger(skor) ||
      skor < 0 ||
      skor > total
    ) {
      return errorResponse(400, 'INPUT_TIDAK_VALID', 'Nilai skor tidak valid.');
    }

    // Pastikan study_set milik user saat ini
    const { data: ownedSet, error: lookupError } = await supabase
      .from('study_sets')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (lookupError || !ownedSet) {
      return errorResponse(404, 'TIDAK_DITEMUKAN', 'Materi belajar tidak ditemukan.');
    }

    const { data: attempt, error: insertError } = await supabase
      .from('quiz_attempts')
      .insert({
        study_set_id: id,
        user_id: user.id,
        skor,
        total,
      })
      .select('id, skor, total, dibuat_pada')
      .single();

    if (insertError) {
      console.error('[api/history/[id]/attempt POST] Error:', insertError.message);
      return errorResponse(500, 'SERVER_ERROR', 'Gagal menyimpan skor kuis.');
    }

    return NextResponse.json({ attempt }, { status: 201 });
  } catch (err) {
    console.error('[api/history/[id]/attempt POST] Unexpected error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'Gagal menyimpan skor kuis.');
  }
}
