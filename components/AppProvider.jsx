'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { getBrowserSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client';

const THEME_STORAGE_KEY = 'studybuddy-theme';
const THEME_EVENT = 'studybuddy-theme-change';

const AppContext = createContext(null);

function readStoredTheme() {
  if (typeof window === 'undefined') return 'system';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return 'system';
}

function subscribeTheme(callback) {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e) => {
    if (e.key === THEME_STORAGE_KEY) callback();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function applyThemeToDocument(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);

  if (theme === 'system') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', theme);
  }
  root.classList.toggle('dark', isDark);
}

export function AppProvider({ children }) {
  const supabaseConfigured = isSupabaseConfigured();
  const supabase = useMemo(() => getBrowserSupabaseClient(), []);

  const theme = useSyncExternalStore(
    subscribeTheme,
    readStoredTheme,
    () => 'system'
  );

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(supabaseConfigured);
  const [authNotice, setAuthNotice] = useState('');

  // Tangkap parameter ?auth=cancelled atau ?auth=error setelah callback OAuth
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const params = new URLSearchParams(window.location.search);
    const status = params.get('auth');
    if (status !== 'cancelled' && status !== 'error') return undefined;

    const timer = window.setTimeout(() => {
      setAuthNotice(
        status === 'cancelled'
          ? 'Login dibatalkan. Kamu tetap bisa memakai StudyBuddy sebagai tamu.'
          : 'Proses login belum selesai. Kamu tetap bisa memakai StudyBuddy sebagai tamu.'
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Sinkronkan class/atribut dark mode dengan pengaturan saat ini & preferensi sistem
  useEffect(() => {
    applyThemeToDocument(theme);

    if (theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyThemeToDocument('system');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Abaikan jika gagal menyimpan
    }
    applyThemeToDocument(nextTheme);
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  const cycleTheme = useCallback(() => {
    const isCurrentlyDark =
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark');
    setTheme(isCurrentlyDark ? 'light' : 'dark');
  }, [setTheme]);

  // Pantau sesi login Google via Supabase Auth
  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        setUser(data?.user ?? null);
        setAuthLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const signInWithGoogle = useCallback(async () => {
    setAuthNotice('');
    if (!supabase) {
      setAuthNotice(
        'Login Google belum aktif karena konfigurasi Supabase belum diisi. Kamu tetap bisa memakai semua fitur StudyBuddy sebagai tamu.'
      );
      return { ok: false };
    }

    try {
      const origin =
        typeof window !== 'undefined'
          ? window.location.origin
          : process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${origin}/auth/callback`,
        },
      });
      if (error) {
        setAuthNotice('Gagal memulai login Google. Kamu tetap bisa lanjut sebagai tamu.');
        return { ok: false };
      }
      return { ok: true };
    } catch {
      setAuthNotice('Koneksi bermasalah saat membuka login Google. Coba lagi sebentar.');
      return { ok: false };
    }
  }, [supabase]);

  const signOut = useCallback(async () => {
    setAuthNotice('');
    if (!supabase) return;
    try {
      await supabase.auth.signOut();
      setUser(null);
    } catch {
      setAuthNotice('Gagal keluar dari akun. Coba muat ulang halaman.');
    }
  }, [supabase]);

  const clearAuthNotice = useCallback(() => setAuthNotice(''), []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      cycleTheme,
      user,
      authLoading,
      supabaseConfigured,
      authNotice,
      setAuthNotice,
      clearAuthNotice,
      signInWithGoogle,
      signOut,
    }),
    [
      theme,
      setTheme,
      cycleTheme,
      user,
      authLoading,
      supabaseConfigured,
      authNotice,
      clearAuthNotice,
      signInWithGoogle,
      signOut,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp harus dipanggil di dalam AppProvider');
  }
  return ctx;
}
