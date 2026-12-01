import { NextResponse } from 'next/server';
import { getServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const oauthError = searchParams.get('error');
  const rawNext = searchParams.get('next') || '/';

  // Lindungi dari open redirect: hanya izinkan path relatif internal
  const safeNext =
    rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';

  if (oauthError) {
    return NextResponse.redirect(new URL('/?auth=cancelled', origin));
  }

  if (!code) {
    return NextResponse.redirect(new URL('/?auth=cancelled', origin));
  }

  const supabase = await getServerSupabaseClient();
  if (!supabase) {
    return NextResponse.redirect(new URL('/?auth=error', origin));
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL('/?auth=error', origin));
  }

  return NextResponse.redirect(new URL(safeNext, origin));
}
