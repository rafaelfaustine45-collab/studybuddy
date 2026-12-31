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
    <>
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

    {mobileMenuOpen && (
      <div className="fixed inset-0 z-50 flex lg:hidden">
        <div
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        />

        <aside
          aria-label="Sidebar menu navigasi"
          className="mobile-menu-enter relative z-10 flex h-full w-[285px] max-w-[84vw] flex-col border-r border-[var(--border-paper)] bg-[var(--bg-paper)] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-paper)] px-4 py-3">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 text-[var(--ink-primary)]"
            >
              <StudyBuddyLogo className="h-7 w-8" />
              <span className="flex items-center gap-1.5 font-heading text-base font-extrabold tracking-tight">
                StudyBuddy
                <span className="rounded-md bg-[var(--stabilo)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--stabilo-ink)]">
                  AI
                </span>
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Tutup sidebar menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
            <div>
              <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                Menu Utama
              </p>
              <nav aria-label="Menu utama mobile" className="space-y-1">
                {NAV_LINKS.filter((item) => item.href !== '/riwayat' || Boolean(user)).map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                          : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          active
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--bg-paper-alt)] text-[var(--ink-muted)] ring-1 ring-[var(--border-paper)]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-[var(--border-paper)]/80 pt-4">
              <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                Alat &amp; Pengaturan
              </p>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openFocusModal();
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    isTimerRunning
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-paper-alt)] text-[var(--accent)] ring-1 ring-[var(--border-paper)]">
                      <Timer className={`h-3.5 w-3.5 ${isTimerRunning ? 'animate-pulse' : ''}`} aria-hidden="true" />
                    </span>
                    <span>{isTimerRunning ? `Timer (${clockLabel})` : 'Timer Fokus'}</span>
                  </span>
                  <span className="text-[11px] font-medium text-[var(--ink-muted)]">Pomodoro</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openProgressModal();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-2.5 py-2.5 text-left text-sm font-semibold text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-paper-alt)] text-[var(--accent)] ring-1 ring-[var(--border-paper)]">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>Progres &amp; Lencana</span>
                  </span>
                  <span className="rounded-md bg-[var(--stabilo)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--stabilo-ink)]">
                    Lv.{levelInfo.level}
                  </span>
                </button>

                <Link
                  href="/akun"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive('/akun')
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      isActive('/akun')
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg-paper-alt)] text-[var(--ink-muted)] ring-1 ring-[var(--border-paper)]'
                    }`}
                  >
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>Menu Akun</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="border-t border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/70 p-3">
            {user ? (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-paper)] px-2.5 py-2 ring-1 ring-[var(--border-paper)]">
                <Link
                  href="/akun"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-w-0 flex-1 items-center gap-2.5"
                >
                  {avatarUrl && !avatarFailed ? (
                    <Image
                      src={avatarUrl}
                      alt={displayName}
                      width={32}
                      height={32}
                      unoptimized
                      onError={() => setAvatarFailed(true)}
                      className="h-8 w-8 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white"
                    >
                      {initialLetter}
                    </span>
                  )}
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-bold text-[var(--ink-primary)]">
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
                  aria-label="Keluar akun"
                  title="Keluar akun"
                  className="rounded-lg p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-red-600"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  signInWithGoogle();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Masuk dengan Google</span>
              </button>
            )}
          </div>
        </aside>
      </div>
    )}
    </>
  );
}
