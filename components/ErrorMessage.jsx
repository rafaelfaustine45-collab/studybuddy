'use client';

import { AlertCircle, BookMarked, RefreshCw, WifiOff } from 'lucide-react';

export default function ErrorMessage({
  error,
  onRetry,
  onUseSample,
}) {
  if (!error) return null;

  const isOffline = error.kode === 'OFFLINE';

  return (
    <div
      role="alert"
      className="rounded-xl border border-[var(--danger-border)]/50 bg-[var(--danger-bg)] p-4 text-[var(--danger-ink)]"
    >
      <div className="flex items-start gap-3">
        {isOffline ? (
          <WifiOff className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        ) : (
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        )}

        <div className="flex-1 space-y-2.5">
          <div className="space-y-1">
            <p className="font-heading text-sm font-bold">
              {error.pesan}
            </p>
            {error.hint && (
              <p className="text-xs opacity-90">{error.hint}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] shadow-xs transition-colors hover:bg-[var(--bg-muted)]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Coba lagi</span>
              </button>
            )}

            {onUseSample && (
              <button
                type="button"
                onClick={onUseSample}
                className="inline-flex items-center gap-1.5 rounded-lg border border-current/25 px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              >
                <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pakai contoh bawaan</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
