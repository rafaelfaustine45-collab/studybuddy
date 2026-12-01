'use client';

import Link from 'next/link';
import { ArrowRight, Award, Calendar, Trash2 } from 'lucide-react';

function formatTanggal(isoString) {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

export default function HistoryList({
  items = [],
  deletingId = '',
  onDelete,
}) {
  if (!items.length) {
    return (
      <div className="studio-card rounded-2xl p-8 text-center">
        <p className="font-heading text-base font-bold text-[var(--ink-primary)]">
          Belum ada riwayat belajar tersimpan
        </p>
        <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
          Materi yang baru dibuat AI di Ruang Belajar otomatis tersimpan di sini saat kamu login Google (untuk contoh bawaan, klik &ldquo;Simpan ke riwayat&rdquo;). Obrolan Tanya AI Bebas tersimpan langsung di sidebar halaman Tanya AI.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/belajar"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            <span>Buka Ruang Belajar</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/tanya-ai"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
          >
            <span>Lihat Tanya AI</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
      {items.map((item) => {
        const isDeleting = deletingId === item.id;
        return (
          <li
            key={item.id}
            className="studio-card flex flex-col justify-between gap-4 rounded-2xl p-5"
          >
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                {item.mapel && (
                  <span className="rounded-full bg-[var(--stabilo)] px-2.5 py-0.5 font-bold text-[var(--stabilo-ink)]">
                    {item.mapel}
                  </span>
                )}
                {item.jenjang && (
                  <span className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 py-0.5 font-semibold text-[var(--ink-secondary)]">
                    {item.jenjang}
                  </span>
                )}
                {item.dibuat_pada && (
                  <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    {formatTanggal(item.dibuat_pada)}
                  </span>
                )}
              </div>

              <h2 className="line-clamp-2 font-heading text-base font-bold text-[var(--ink-primary)]">
                {item.judul}
              </h2>

              {item.skor_terakhir ? (
                <p className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-paper-alt)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)]">
                  <Award className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>
                    Skor terakhir: {item.skor_terakhir.skor}/{item.skor_terakhir.total}
                  </span>
                </p>
              ) : (
                <p className="text-xs text-[var(--ink-muted)]">
                  Belum ada riwayat skor kuis
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[var(--border-paper)] pt-3">
              <Link
                href={`/riwayat/${item.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                <span>Buka Materi</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={() => onDelete(item.id)}
                disabled={isDeleting}
                aria-label={`Hapus ${item.judul}`}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-2 text-xs font-semibold text-[var(--ink-muted)] transition-colors hover:border-[var(--danger-border)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)] disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isDeleting ? 'Menghapus…' : 'Hapus'}</span>
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
