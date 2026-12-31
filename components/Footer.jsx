'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import StudyBuddyLogo from '@/components/StudyBuddyLogo';
import { useApp } from '@/components/AppProvider';

export default function Footer() {
  const pathname = usePathname();
  const { user } = useApp();
  if (pathname === '/tanya-ai' || pathname === '/kode' || pathname === '/akun') return null;

  return (
    <footer className="mt-4 border-t border-[var(--border-paper)] bg-[var(--bg-paper)]">
      <div className="page-shell grid grid-cols-1 gap-6 py-6 sm:grid-cols-3">
        <div className="space-y-2.5">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-7 w-8 items-center justify-center text-[var(--ink-primary)]">
              <StudyBuddyLogo className="h-[26px] w-8" />
            </span>
            <span className="font-heading text-base font-extrabold text-[var(--ink-primary)]">
              StudyBuddy AI
            </span>
          </Link>
          <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
            Tempel catatanmu, langsung dapat ringkasan stabilo, kuis pilihan ganda, dan flashcard interaktif untuk pelajar SMP–SMA.
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--ink-primary)]">
            Fitur Utama
          </p>
          <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)]">
            <li>
              <Link href="/tanya-ai" className="hover:text-[var(--accent-ink)] hover:underline">
                Tanya AI Bebas (Chat)
              </Link>
            </li>
            <li>
              <Link href="/belajar" className="hover:text-[var(--accent-ink)] hover:underline">
                Ruang Belajar AI
              </Link>
            </li>
            <li>
              <Link href="/kode" className="hover:text-[var(--accent-ink)] hover:underline">
                Lab Kode AI (Editor)
              </Link>
            </li>
            <li>
              <Link href="/contoh" className="hover:text-[var(--accent-ink)] hover:underline">
                Galeri Contoh Materi
              </Link>
            </li>
            {user && (
              <li>
                <Link href="/riwayat" className="hover:text-[var(--accent-ink)] hover:underline">
                  Riwayat &amp; Skor Kuis
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--ink-primary)]">
            Privasi &amp; Info
          </p>
          <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)]">
            <li>
              <Link href="/akun" className="hover:text-[var(--accent-ink)] hover:underline">
                Menu Akun &amp; Preferensi
              </Link>
            </li>
            <li>
              <Link href="/tentang" className="hover:text-[var(--accent-ink)] hover:underline">
                Tentang &amp; Privasi
              </Link>
            </li>
            <li className="text-[var(--ink-muted)]">
              Mode tamu tidak menyimpan catatanmu di server.
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--border-paper)] bg-[var(--bg-paper-alt)] py-4 text-[11px] text-[var(--ink-muted)]">
        <div className="page-shell flex flex-col items-center justify-between gap-2 sm:flex-row">
          <span>StudyBuddy — Dibuat untuk membantu belajar aktif pelajar Indonesia.</span>
          <span className="inline-flex items-center gap-1.5">
            <span>Dibuat oleh</span>
            <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--accent-ink)]">
              Rafael.DEV
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
