'use client';

import { useState } from 'react';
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
  X,
} from 'lucide-react';
import StudyBuddyLogo from '@/components/StudyBuddyLogo';
import { useApp } from '@/components/AppProvider';
import { useStudyTools } from '@/components/StudyToolsProvider';
import { getLevelInfo } from '@/lib/gamification';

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

  const levelInfo = getLevelInfo(progress.exp);
  const clockLabel = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Pelajar';
  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture || '';
  const initialLetter = displayName.charAt(0).toUpperCase();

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
        {/* Brand */}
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

        {/* Navigasi Desktop */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-0.5 lg:flex xl:gap-1"
        >
          {NAV_LINKS.map((item) => {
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

        {/* Aksi Kanan (Fokus + Level/Streak + Tema + Auth + Tombol Menu Mobile) */}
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
            <Moon className="hidden h-4 w-4 shrink-0 text-violet-400 dark:inline" aria-hidden="true" />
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
              <div className="flex items-center gap-2 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] py-1 pl-1.5 pr-2">
                {avatarUrl && !avatarFailed ? (
                  <Image
                    src={avatarUrl}
                    alt={`Foto profil ${displayName}`}
                    width={24}
                    height={24}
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
            <button
              type="button"
              onClick={signInWithGoogle}
              className="hidden h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] sm:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Masuk <span className="hidden xl:inline">Google</span></span>
            </button>
          )}

          {/* Tombol Menu Mobile & Tablet */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-primary)] lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

          {/* Drawer Navigasi Mobile & Tablet */}
      {mobileMenuOpen && (
        <div className="border-t border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-3 sm:px-6 lg:hidden">
          <div className="mb-3 grid grid-cols-2 gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openFocusModal();
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)]"
            >
              <Timer className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{isTimerRunning ? clockLabel : 'Timer Fokus'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openProgressModal();
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)]"
            >
              <Award className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Lv.{levelInfo.level} · {progress.streakDays || 0} Streak</span>
            </button>
          </div>

          <nav aria-label="Menu mobile" className="grid grid-cols-1 gap-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-[var(--border-paper)] pt-3 sm:hidden">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white"
                  >
                    {initialLetter}
                  </span>
                  <span className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                    {displayName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Keluar</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  signInWithGoogle();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Masuk dengan Google</span>
              </button>
            )}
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
