import { createBrowserClient } from '@supabase/ssr';

let browserClient = null;

export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      anonKey &&
      (url.startsWith('https://') || url.startsWith('http://'))
  );
}

/**
 * Mengembalikan Supabase client di browser, atau null jika Supabase belum dikonfigurasi.
 * Aplikasi tetap berjalan normal dalam mode tamu meski mengembalikan null.
 */
export function getBrowserSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
  }

  return browserClient;
}
