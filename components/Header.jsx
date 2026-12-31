'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  BookOpen,
  Code2,
  Flame,
  History,
  Home,
  Info,
  LogIn,
  LogOut,
  Menu,
  MessagesSquare,
  Moon,
  Sparkles,
  Sun,
  Timer,
  User,
  X,
} from 'lucide-react';
import StudyBuddyLogo from '@/components/StudyBuddyLogo';
import { useApp } from '@/components/AppProvider';
import { useStudyTools } from '@/components/StudyToolsProvider';
import { getLevelInfo } from '@/lib/gamification';
import {
  DEFAULT_LOCAL_PROFILE,
  getEffectiveProfile,
  readStoredProfile,
  subscribeProfile,
} from '@/lib/profile';

const NAV_LINKS = [
  { href: '/', label: 'Beranda', icon: Home },
  { href: '/tanya-ai', label: 'Tanya AI', icon: MessagesSquare },
  { href: '/belajar', label: 'Ruang Belajar', icon: Sparkles },
  { href: '/kode', label: 'Lab Kode', icon: Code2 },
  { href: '/contoh', label: 'Contoh', icon: BookOpen },
  { href: '/riwayat', label: 'Riwayat', icon: History },
  { href: '/tentang', label: 'Tentang', icon: Info },
];

const MOBILE_FEATURE_LINKS = [
  {
    href: '/tanya-ai',
    label: 'Tanya AI',
    desc: 'Chat bebas & foto soal',
    icon: MessagesSquare,
  },
  {
    href: '/belajar',
    label: 'Ruang Belajar',
    desc: 'Ringkas, kuis & kartu',
    icon: Sparkles,
  },
  {
    href: '/kode',
    label: 'Lab Kode',
    desc: 'Editor web & Python',
    icon: Code2,
  },
  {
    href: '/contoh',
    label: 'Contoh Materi',
    desc: 'Materi siap pakai',
    icon: BookOpen,
  },
];

const MOBILE_SECONDARY_LINKS = [
  { href: '/', label: 'Beranda', icon: Home },
  { href: '/riwayat', label: 'Riwayat', icon: History },
  { href: '/tentang', label: 'Tentang', icon: Info },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    cycleTheme,
    user,
    authLoading,
    authNotice,
    clearAuthNotice,
    signInWithGoogle,
    signOut,
  } = useApp();

  const {
    progress,
    isTimerRunning,
    secondsLeft,
    openFocusModal,
    openProgressModal,
  } = useStudyTools();

  const [avatarFailed, setAvatarFailed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const localProfile = useSyncExternalStore(
    subscribeProfile,
    readStoredProfile,
    () => DEFAULT_LOCAL_PROFILE
  );

  const levelInfo = getLevelInfo(progress.exp);
  const clockLabel = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  const { displayName, avatarUrl, initialLetter } = getEffectiveProfile(user, localProfile);

  async function handleSignOut() {
    setMobileMenuOpen(false);
    await signOut();
    if (pathname.startsWith('/riwayat')) {
      router.push('/');
    }
  }

  function isActive(href) {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-paper)] bg-[var(--bg-paper)]/92 backdrop-blur-md">
      <div className="page-shell flex items-center justify-between gap-3 py-2.5">
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="group inline-flex shrink-0 items-center gap-2.5 rounded-xl py-0.5 text-[var(--ink-primary)] transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-10 items-center justify-center text-[var(--ink-primary)] transition-transform duration-200 group-hover:scale-105">
            <StudyBuddyLogo className="h-8 w-10" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="flex items-center gap-1.5 font-heading text-lg font-extrabold tracking-tight">
              StudyBuddy
              <span className="rounded-md bg-[var(--stabilo)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--stabilo-ink)]">
                AI
              </span>
            </span>
            <span className="hidden text-[11px] font-medium text-[var(--ink-muted)] 2xl:block">
              Tempel catatanmu, langsung belajar
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-0.5 lg:flex xl:gap-1"
        >
          {NAV_LINKS.filter((item) => item.href !== '/riwayat' || Boolean(user)).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors xl:px-2.5 ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0 lg:hidden xl:block" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={openFocusModal}
            aria-label="Buka Timer Fokus Pomodoro"
            title="Ruang Fokus Belajar (Pomodoro)"
            className={`inline-flex h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              isTimerRunning
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
            }`}
          >
            <Timer className={`h-4 w-4 shrink-0 ${isTimerRunning ? 'animate-pulse text-[var(--accent)]' : ''}`} aria-hidden="true" />
            <span className={isTimerRunning ? 'tabular-nums font-bold' : 'hidden xl:inline'}>
              {isTimerRunning ? clockLabel : 'Fokus'}
            </span>
          </button>

          <button
            type="button"
            onClick={openProgressModal}
            aria-label={`Lihat progres level ${levelInfo.level} dan streak belajar`}
            title="Progres, Level & Lencana Belajarku"
            className="hidden h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 text-xs font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)] sm:inline-flex"
          >
            <Award className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>Lv.{levelInfo.level}</span>
            {(progress.streakDays || 0) > 0 && (
              <span className="inline-flex items-center gap-0.5 rounded-md bg-[var(--stabilo)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--stabilo-ink)]">
                <Flame className="h-3 w-3 text-orange-600" aria-hidden="true" />
                {progress.streakDays}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            aria-label="Ganti tema terang atau gelap"
            title="Ganti tema terang atau gelap"
            className="inline-flex h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)]"
          >
            <Sun className="h-4 w-4 shrink-0 text-amber-500 dark:hidden" aria-hidden="true" />
            <Moon className="hidden h-4 w-4 shrink-0 text-zinc-200 dark:inline" aria-hidden="true" />
            <span className="hidden xl:inline">
              <span className="dark:hidden">Terang</span>
              <span className="hidden dark:inline">Gelap</span>
            </span>
          </button>

          {authLoading ? (
            <div
              aria-hidden="true"
              className="h-9 w-24 animate-pulse rounded-lg bg-[var(--bg-muted)]"
            />
          ) : user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] py-1 pl-1.5 pr-1.5">
                <Link
                  href="/akun"
                  title="Buka Menu Akun"
                  className="flex items-center gap-2 rounded-md px-1 py-0.5 transition-colors hover:bg-[var(--bg-muted)]"
                >
                  {avatarUrl && !avatarFailed ? (
                    <Image
                      src={avatarUrl}
                      alt={`Foto profil ${displayName}`}
                      width={24}
                      height={24}
                      unoptimized
                      onError={() => setAvatarFailed(true)}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white"
                    >
                      {initialLetter}
                    </span>
                  )}
                  <span className="max-w-[110px] truncate text-xs font-medium text-[var(--ink-primary)]">
                    {displayName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  title="Keluar dari akun"
                  aria-label="Keluar"
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Keluar</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                href="/akun"
                title="Menu Akun & Preferensi"
                aria-label="Menu Akun"
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                  isActive('/akun')
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <User className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Masuk <span className="hidden xl:inline">Google</span></span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors lg:hidden ${
              mobileMenuOpen
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-x-0 bottom-0 top-[57px] z-50 lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
            className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px]"
          />

          <div className="mobile-menu-enter relative mx-3 mt-2 max-h-[calc(100dvh-76px)] overflow-y-auto rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)]/98 p-3.5 shadow-2xl backdrop-blur-md sm:mx-6">
            <div className="mb-3.5 grid grid-cols-2 gap-2 sm:hidden">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openFocusModal();
                }}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  isTimerRunning
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]'
                }`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-paper)] text-[var(--accent)] ring-1 ring-[var(--border-paper)]">
                  <Timer className={`h-3.5 w-3.5 ${isTimerRunning ? 'animate-pulse' : ''}`} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-bold">
                    {isTimerRunning ? clockLabel : 'Timer Fokus'}
                  </span>
                  <span className="block text-[10px] text-[var(--ink-muted)]">
                    Pomodoro
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openProgressModal();
                }}
                className="flex items-center gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-2.5 text-left text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-paper)] text-[var(--accent)] ring-1 ring-[var(--border-paper)]">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-bold">
                    Lv.{levelInfo.level} · {progress.streakDays || 0} Streak
                  </span>
                  <span className="block text-[10px] text-[var(--ink-muted)]">
                    Progres &amp; Lencana
                  </span>
                </span>
              </button>
            </div>

            <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Fitur Utama
            </p>
            <nav aria-label="Menu fitur utama mobile" className="grid grid-cols-2 gap-2">
              {MOBILE_FEATURE_LINKS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex flex-col gap-2 rounded-xl border p-3 transition-all ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/75 text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        active
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--bg-paper)] text-[var(--accent)] ring-1 ring-[var(--border-paper)]'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <span className="block text-xs font-bold leading-tight">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-[10px] leading-snug text-[var(--ink-muted)]">
                        {item.desc}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </nav>

            <nav
              aria-label="Menu navigasi lainnya"
              className={`mt-2.5 grid gap-1.5 ${user ? 'grid-cols-3' : 'grid-cols-2'}`}
            >
              {MOBILE_SECONDARY_LINKS.filter(
                (item) => item.href !== '/riwayat' || Boolean(user)
              ).map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-paper)]/80 bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 border-t border-[var(--border-paper)] pt-3 sm:hidden">
              {user ? (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-paper-alt)] px-3 py-2 ring-1 ring-[var(--border-paper)]">
                  <Link
                    href="/akun"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-0.5 transition-opacity hover:opacity-85"
                  >
                    {avatarUrl && !avatarFailed ? (
                      <Image
                        src={avatarUrl}
                        alt={displayName}
                        width={28}
                        height={28}
                        unoptimized
                        onError={() => setAvatarFailed(true)}
                        className="h-7 w-7 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white"
                      >
                        {initialLetter}
                      </span>
                    )}
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-[var(--ink-primary)]">
                        {displayName}
                      </span>
                      <span className="block text-[10px] text-[var(--ink-muted)]">
                        Kelola Akun
                      </span>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-red-600"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Keluar</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/akun"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-2.5 text-xs font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    <span>Menu Akun</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      signInWithGoogle();
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>Masuk Google</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {authNotice && (
        <div
          role="status"
          aria-live="polite"
          className="border-t border-[var(--border-paper)] bg-[var(--accent-soft)] py-2 text-xs text-[var(--ink-primary)]"
        >
          <div className="page-shell flex items-center justify-between gap-2">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={clearAuthNotice}
              aria-label="Tutup pemberitahuan"
              className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
