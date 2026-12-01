import { NextResponse } from 'next/server';
import { getServerSupabaseClient } from '@/lib/supabase/server';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function errorResponse(status, kode, pesan) {
  return NextResponse.json({ error: { kode, pesan } }, { status });
}

export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    if (!id || !UUID_REGEX.test(id)) {
      return errorResponse(400, 'ID_TIDAK_VALID', 'ID riwayat tidak valid.');
    }

    const supabase = await getServerSupabaseClient();
    if (!supabase) {
      return errorResponse(
        401,
        'BELUM_LOGIN',
        'Masuk dengan Google dulu untuk membuka riwayat.'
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
        'Sesimu berakhir. Masuk lagi untuk membuka riwayat.'
      );
    }

    const { data, error } = await supabase
      .from('study_sets')
      .select('id, judul, mapel, jenjang, catatan, hasil, dibuat_pada, quiz_attempts(id, skor, total, dibuat_pada)')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (error || !data) {
      return errorResponse(404, 'TIDAK_DITEMUKAN', 'Riwayat belajar tidak ditemukan.');
    }

    const attempts = Array.isArray(data.quiz_attempts)
      ? [...data.quiz_attempts].sort(
          (a, b) => new Date(b.dibuat_pada) - new Date(a.dibuat_pada)
        )
      : [];

    return NextResponse.json({
      item: {
        id: data.id,
        judul: data.judul,
        mapel: data.mapel,
        jenjang: data.jenjang,
        catatan: data.catatan,
        hasil: data.hasil,
        dibuat_pada: data.dibuat_pada,
        quiz_attempts: attempts,
      },
    });
  } catch (err) {
    console.error('[api/history/[id] GET] Unexpected error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'Gagal membuka detail riwayat.');
  }
}

export async function DELETE(_request, context) {
  try {
    const { id } = await context.params;
    if (!id || !UUID_REGEX.test(id)) {
      return errorResponse(400, 'ID_TIDAK_VALID', 'ID riwayat tidak valid.');
    }

    const supabase = await getServerSupabaseClient();
    if (!supabase) {
      return errorResponse(
        401,
        'BELUM_LOGIN',
        'Masuk dengan Google dulu untuk menghapus riwayat.'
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
        'Sesimu berakhir. Masuk lagi untuk menghapus riwayat.'
      );
    }

    const { error } = await supabase
      .from('study_sets')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      console.error('[api/history/[id] DELETE] Supabase error:', error.message);
      return errorResponse(500, 'SERVER_ERROR', 'Gagal menghapus riwayat.');
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error('[api/history/[id] DELETE] Unexpected error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'Gagal menghapus riwayat.');
  }
}
