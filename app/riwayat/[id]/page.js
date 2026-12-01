'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Award, ChevronDown, ChevronUp, LogIn } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import ResultTabs from '@/components/ResultTabs';
import TutorChat from '@/components/TutorChat';

function formatWaktu(isoString) {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

export default function RiwayatDetailPage({ params }) {
  const { id } = use(params);
  const { user, authLoading, signInWithGoogle } = useApp();

  const [item, setItem] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loadedKey, setLoadedKey] = useState('');
  const [error, setError] = useState('');
  const [showOriginalNote, setShowOriginalNote] = useState(false);
  const [tutorMode, setTutorMode] = useState('normal');

  const loading = Boolean(user && id && loadedKey !== `${user.id}:${id}` && !error);

  useEffect(() => {
    if (authLoading || !user || !id) return undefined;
    let active = true;
    fetch(`/api/history/${id}`)
      .then(async (res) => {
        const payload = await res.json().catch(() => null);
        if (!active) return;
        if (!res.ok) {
          setError(payload?.error?.pesan || 'Riwayat tidak ditemukan.');
          return;
        }
        setItem(payload?.item || null);
        setAttempts(payload?.item?.quiz_attempts || []);
        setLoadedKey(`${user.id}:${id}`);
      })
      .catch(() => {
        if (!active) return;
        setError('Tidak ada koneksi internet.');
      });
    return () => {
      active = false;
    };
  }, [authLoading, user, id]);

  async function handleQuizComplete(skor, total) {
    try {
      const res = await fetch(`/api/history/${id}/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skor, total }),
      });
      const payload = await res.json().catch(() => null);
      if (res.ok && payload?.attempt) {
        setAttempts((prev) => [payload.attempt, ...prev]);
      }
    } catch {
      // Abaikan jika gagal menyimpan skor
    }
  }

  if (authLoading || loading) {
    return (
      <div className="page-shell space-y-4 py-6 sm:py-8">
        <div className="h-6 w-36 animate-pulse rounded bg-[var(--bg-muted)]" />
        <div className="h-64 animate-pulse rounded-2xl bg-[var(--bg-muted)]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8 sm:px-6">
        <section className="studio-card rounded-2xl p-6 text-center">
          <h1 className="font-heading text-lg font-bold text-[var(--ink-primary)]">
            Masuk dulu untuk membuka riwayat ini
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
            Materi tersimpan bersifat pribadi dan hanya bisa diakses oleh pemilik akun.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Masuk dengan Google</span>
            </button>
            <Link
              href="/belajar"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)]"
            >
              Ke Ruang Belajar
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="page-shell space-y-4 py-6 sm:py-8">
        <Link
          href="/riwayat"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Riwayat</span>
        </Link>

        <div
          role="alert"
          className="rounded-xl border border-[var(--danger-border)]/50 bg-[var(--danger-bg)] p-4 text-sm font-medium text-[var(--danger-ink)]"
        >
          {error || 'Riwayat tidak ditemukan.'}
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell space-y-5 py-6 sm:py-8">
      <div className="space-y-2.5">
        <Link
          href="/riwayat"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Riwayat</span>
        </Link>

        <h1 className="font-heading text-2xl font-extrabold text-[var(--ink-primary)] sm:text-3xl">
          {item.judul}
        </h1>

        <button
          type="button"
          onClick={() => setShowOriginalNote((prev) => !prev)}
          aria-expanded={showOriginalNote}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]"
        >
          {showOriginalNote ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{showOriginalNote ? 'Sembunyikan catatan asli' : 'Lihat catatan asli'}</span>
        </button>

        {showOriginalNote && (
          <div className="studio-card rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap text-[var(--ink-secondary)]">
            {item.catatan}
          </div>
        )}
      </div>

      <ResultTabs
        result={item.hasil}
        meta={{
          mapel: item.mapel,
          jenjang: item.jenjang,
        }}
        canSave={false}
        onQuizComplete={handleQuizComplete}
        shareNote={item.catatan}
      />

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[var(--ink-muted)]">
            Gaya penjelasan Tutor AI:
          </p>
          <button
            type="button"
            role="switch"
            aria-checked={tutorMode === 'sederhana'}
            onClick={() =>
              setTutorMode((prev) => (prev === 'sederhana' ? 'normal' : 'sederhana'))
            }
            className={`rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
              tutorMode === 'sederhana'
                ? 'border-[var(--stabilo-border)] bg-[var(--stabilo)] text-[var(--stabilo-ink)]'
                : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
            }`}
          >
            {tutorMode === 'sederhana'
              ? 'Mode umur 10 tahun: Aktif'
              : 'Aktifkan mode umur 10 tahun'}
          </button>
        </div>

        <TutorChat
          catatan={item.catatan}
          mapel={item.mapel || 'Umum'}
          jenjang={item.jenjang || 'SMP'}
          mode={tutorMode}
        />
      </div>

      {attempts.length > 0 && (
        <section
          aria-label="Riwayat skor kuis"
          className="studio-card rounded-2xl p-5"
        >
          <h2 className="mb-3 flex items-center gap-1.5 font-heading text-sm font-bold text-[var(--ink-primary)]">
            <Award className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>Riwayat Skor Kuis</span>
          </h2>
          <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)]">
            {attempts.map((attempt) => (
              <li
                key={attempt.id}
                className="flex items-center justify-between border-b border-[var(--border-paper)]/60 py-2 last:border-none"
              >
                <span className="font-semibold text-[var(--ink-primary)]">
                  Skor: {attempt.skor} / {attempt.total}
                </span>
                <span className="text-[var(--ink-muted)]">
                  {formatWaktu(attempt.dibuat_pada)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
