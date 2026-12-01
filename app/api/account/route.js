import { NextResponse } from 'next/server';
import { getServerSupabaseClient } from '@/lib/supabase/server';

function errorResponse(status, kode, pesan) {
  return NextResponse.json({ error: { kode, pesan } }, { status });
}

export async function DELETE() {
  try {
    const supabase = await getServerSupabaseClient();
    if (!supabase) {
      return errorResponse(401, 'BELUM_LOGIN', 'Masuk dulu untuk mengelola data akun.');
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return errorResponse(401, 'BELUM_LOGIN', 'Sesimu sudah berakhir.');
    }

    const { error: attemptsErr } = await supabase
      .from('quiz_attempts')
      .delete()
      .eq('user_id', user.id);

    if (attemptsErr) {
      console.error('[api/account DELETE] quiz_attempts:', attemptsErr.message);
      return errorResponse(500, 'SERVER_ERROR', 'Gagal menghapus riwayat skor kuis.');
    }

    const { error: setsErr } = await supabase
      .from('study_sets')
      .delete()
      .eq('user_id', user.id);

    if (setsErr) {
      console.error('[api/account DELETE] study_sets:', setsErr.message);
      return errorResponse(500, 'SERVER_ERROR', 'Gagal menghapus riwayat materi.');
    }

    const { error: profErr } = await supabase
      .from('profiles')
      .delete()
      .eq('id', user.id);

    if (profErr) {
      console.error('[api/account DELETE] profiles:', profErr.message);
      return errorResponse(500, 'SERVER_ERROR', 'Gagal menghapus data profil.');
    }

    await supabase.auth.signOut().catch(() => null);

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error('[api/account DELETE] Unexpected error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'Gagal menghapus data akun.');
  }
}
