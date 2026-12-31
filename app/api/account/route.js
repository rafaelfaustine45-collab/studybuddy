import { NextResponse } from 'next/server';
import { getServerSupabaseClient } from '@/lib/supabase/server';

const MAX_NAME_CHARS = 80;
const MAX_AVATAR_CHARS = 350_000;

function errorResponse(status, kode, pesan) {
  return NextResponse.json({ error: { kode, pesan } }, { status });
}

function isValidAvatarUrl(value) {
  if (!value) return true;
  if (typeof value !== 'string' || value.length > MAX_AVATAR_CHARS) return false;
  return (
    value.startsWith('https://') ||
    value.startsWith('data:image/jpeg;base64,') ||
    value.startsWith('data:image/png;base64,') ||
    value.startsWith('data:image/webp;base64,')
  );
}

export async function GET() {
  try {
    const supabase = await getServerSupabaseClient();
    if (!supabase) {
      return errorResponse(401, 'BELUM_LOGIN', 'Masuk dulu untuk melihat profil akun.');
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return errorResponse(401, 'BELUM_LOGIN', 'Sesimu sudah berakhir.');
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('nama, foto_url')
      .eq('id', user.id)
      .maybeSingle();

    return NextResponse.json({
      profile: {
        nama:
          profile?.nama ||
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          '',
        foto_url:
          profile?.foto_url ??
          user.user_metadata?.avatar_url ??
          user.user_metadata?.picture ??
          '',
        email: user.email || '',
      },
    });
  } catch (err) {
    console.error('[api/account GET] Unexpected error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'Gagal memuat data akun.');
  }
}

export async function PATCH(request) {
  try {
    const supabase = await getServerSupabaseClient();
    if (!supabase) {
      return errorResponse(401, 'BELUM_LOGIN', 'Masuk dulu untuk memperbarui akun.');
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return errorResponse(401, 'BELUM_LOGIN', 'Sesimu sudah berakhir.');
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return errorResponse(400, 'DATA_TIDAK_VALID', 'Data profil tidak valid.');
    }

    const nama = String(body.nama || '')
      .replace(/[<>]/g, '')
      .trim()
      .slice(0, MAX_NAME_CHARS);

    if (!nama) {
      return errorResponse(400, 'NAMA_KOSONG', 'Nama tampilan tidak boleh kosong.');
    }

    const hasFoto = Object.prototype.hasOwnProperty.call(body, 'foto_url');
    const fotoUrl = hasFoto ? String(body.foto_url || '').trim() : undefined;

    if (hasFoto && !isValidAvatarUrl(fotoUrl)) {
      return errorResponse(400, 'FOTO_TIDAK_VALID', 'Format atau ukuran foto profil tidak valid.');
    }

    const upsertRow = {
      id: user.id,
      nama,
      ...(hasFoto ? { foto_url: fotoUrl || null } : {}),
    };

    const { error: dbErr } = await supabase
      .from('profiles')
      .upsert(upsertRow, { onConflict: 'id' });

    if (dbErr) {
      console.error('[api/account PATCH] profiles:', dbErr.message);
      return errorResponse(500, 'SERVER_ERROR', 'Gagal menyimpan perubahan profil.');
    }

    await supabase.auth
      .updateUser({
        data: {
          full_name: nama,
        },
      })
      .catch(() => null);

    return NextResponse.json({
      profile: {
        nama,
        foto_url: hasFoto ? fotoUrl || '' : undefined,
      },
    });
  } catch (err) {
    console.error('[api/account PATCH] Unexpected error:', err?.message || err);
    return errorResponse(500, 'SERVER_ERROR', 'Gagal menyimpan perubahan profil.');
  }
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
