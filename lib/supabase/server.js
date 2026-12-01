import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export function isSupabaseServerConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      anonKey &&
      (url.startsWith('https://') || url.startsWith('http://'))
  );
}

/**
 * Membuat Supabase client di server (Route Handler / Server Component) menggunakan cookie sesi httpOnly.
 * Mengembalikan null jika Supabase belum dikonfigurasi.
 */
export async function getServerSupabaseClient() {
  if (!isSupabaseServerConfigured()) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Diabaikan ketika dipanggil dari Server Component read-only
          }
        },
      },
    }
  );
}
