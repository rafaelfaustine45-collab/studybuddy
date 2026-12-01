'use client';

import { BookmarkCheck, LogIn, X } from 'lucide-react';
import { useApp } from '@/components/AppProvider';

export default function LoginPrompt({ onDismiss }) {
  const { user, authLoading, signInWithGoogle } = useApp();

  if (authLoading || user) return null;

  return (
    <aside
      aria-label="Ajakan simpan riwayat"
      className="flex flex-col gap-3 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-ink)]">
          <BookmarkCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="space-y-0.5">
          <p className="font-heading text-sm font-bold text-[var(--ink-primary)]">
            Mau simpan bahan belajar ini?
          </p>
          <p className="text-xs text-[var(--ink-muted)]">
            Kamu sedang memakai mode tamu. Masuk dengan Google (opsional) kalau ingin menyimpan ringkasan dan skor kuis ke riwayat.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-center">
        <button
          type="button"
          onClick={signInWithGoogle}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Masuk dengan Google</span>
        </button>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Tutup ajakan masuk"
            className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </aside>
  );
}
