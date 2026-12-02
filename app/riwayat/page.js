'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  BookOpen,
  History,
  LogIn,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import HistoryList from '@/components/HistoryList';

export default function RiwayatPage() {
  const router = useRouter();
  const { user, authLoading, signInWithGoogle, signOut, setAuthNotice } = useApp();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [maxItems, setMaxItems] = useState(50);
  const [loadedUserId, setLoadedUserId] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const loading = Boolean(user && loadedUserId !== user.id && !error) || refreshing;

  const fetchHistory = useCallback(async (userId) => {
    try {
      const res = await fetch('/api/history');
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        setError(payload?.error?.pesan || 'Gagal memuat riwayat belajar.');
        setItems([]);
        return;
      }
      setItems(payload?.items || []);
      setTotal(payload?.total || 0);
      setMaxItems(payload?.maxItems || 50);
      setLoadedUserId(userId);
    } catch {
      setError('Tidak ada koneksi internet.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || !user) return undefined;
    let active = true;
    fetch('/api/history')
      .then(async (res) => {
        const payload = await res.json().catch(() => null);
        if (!active) return;
        if (!res.ok) {
          setError(payload?.error?.pesan || 'Gagal memuat riwayat belajar.');
          setItems([]);
          return;
        }
        setItems(payload?.items || []);
        setTotal(payload?.total || 0);
        setMaxItems(payload?.maxItems || 50);
        setLoadedUserId(user.id);
      })
      .catch(() => {
        if (!active) return;
        setError('Tidak ada koneksi internet.');
      });
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  function handleRefresh() {
    if (!user) return;
    setError('');
    setRefreshing(true);
    fetchHistory(user.id);
  }

  async function handleDelete(id) {
    setDeletingId(id);
    setError('');
    try {
      const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        setError(payload?.error?.pesan || 'Gagal menghapus riwayat.');
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
    } catch {
      setError('Tidak ada koneksi internet saat menghapus riwayat.');
    } finally {
      setDeletingId('');
    }
  }

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.judul?.toLowerCase().includes(q) ||
        it.mapel?.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const averageScorePct = useMemo(() => {
    const scored = items.filter((it) => it.skor_terakhir && it.skor_terakhir.total > 0);
    if (!scored.length) return null;
    const sum = scored.reduce(
      (acc, it) => acc + (it.skor_terakhir.skor / it.skor_terakhir.total) * 100,
      0
    );
    return Math.round(sum / scored.length);
  }, [items]);

  if (authLoading) {
    return (
      <div className="page-shell space-y-4 py-6 sm:py-8">
        <div className="h-8 w-48 animate-pulse rounded bg-[var(--bg-muted)]" />
        <div className="h-36 animate-pulse rounded-2xl bg-[var(--bg-muted)]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-23rem)] max-w-xl items-center px-4 py-8 sm:px-6">
        <section className="studio-card w-full rounded-3xl p-6 text-center sm:p-8">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <History className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-[var(--ink-primary)]">
            Masuk dulu untuk melihat riwayat belajar
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
            Halaman riwayat khusus untuk akun yang sudah masuk dengan Google. Tanpa login, kamu tetap bisa memakai semua fitur utama StudyBuddy di Ruang Belajar sebagai tamu.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Masuk dengan Google</span>
            </button>

            <Link
              href="/belajar"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-5 py-3 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
            >
              <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Buka Ruang Belajar</span>
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-shell space-y-5 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/belajar"
            className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Ruang Belajar</span>
          </Link>
          <h1 className="font-heading text-2xl font-extrabold text-[var(--ink-primary)] sm:text-3xl">
            Riwayat &amp; Progres Belajarmu
          </h1>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Muat ulang</span>
        </button>
      </div>

      {/* Ringkasan Statistik Belajar */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="studio-card flex items-center gap-3 rounded-2xl p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-[var(--ink-muted)]">Materi Tersimpan</p>
            <p className="font-heading text-lg font-extrabold text-[var(--ink-primary)]">
              {total} / {maxItems}
            </p>
          </div>
        </div>

        <div className="studio-card flex items-center gap-3 rounded-2xl p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--stabilo)] text-[var(--stabilo-ink)]">
            <Award className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-[var(--ink-muted)]">Rata-rata Skor Kuis</p>
            <p className="font-heading text-lg font-extrabold text-[var(--ink-primary)]">
              {averageScorePct !== null ? `${averageScorePct}%` : 'Belum ada'}
            </p>
          </div>
        </div>

        <div className="studio-card flex items-center gap-2 rounded-2xl p-4">
          <Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau mapel..."
            aria-label="Cari riwayat belajar"
            className="w-full bg-transparent text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none sm:text-sm"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger-border)]/50 bg-[var(--danger-bg)] p-4 text-xs font-medium text-[var(--danger-ink)]"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          <div className="h-36 animate-pulse rounded-2xl bg-[var(--bg-muted)]" />
          <div className="h-36 animate-pulse rounded-2xl bg-[var(--bg-muted)]" />
        </div>
      ) : (
        <HistoryList
          items={filteredItems}
          deletingId={deletingId}
          onDelete={handleDelete}
        />
      )}

      {/* Pengelolaan Data Akun */}
      <section className="studio-card rounded-2xl border border-[var(--danger-border)]/35 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-heading text-sm font-bold text-[var(--ink-primary)]">
              Hapus Seluruh Data Belajar Saya
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Menghapus profil, seluruh riwayat catatan, dan semua skor kuis kamu secara permanen lalu keluar dari akun.
            </p>
          </div>

          {confirmDeleteAccount ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={async () => {
                  setDeletingAccount(true);
                  setError('');
                  try {
                    const res = await fetch('/api/account', { method: 'DELETE' });
                    const payload = await res.json().catch(() => null);
                    if (!res.ok) {
                      setError(payload?.error?.pesan || 'Gagal menghapus data akun.');
                      setDeletingAccount(false);
                      return;
                    }
                    await signOut();
                    setAuthNotice('Seluruh data riwayat dan profil akunmu telah dihapus.');
                    router.push('/');
                  } catch {
                    setError('Tidak ada koneksi internet.');
                    setDeletingAccount(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{deletingAccount ? 'Menghapus…' : 'Ya, Hapus Permanen'}</span>
              </button>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setConfirmDeleteAccount(false)}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-2 text-xs font-semibold text-[var(--ink-secondary)]"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDeleteAccount(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--danger-border)]/50 bg-[var(--danger-bg)] px-3.5 py-2 text-xs font-bold text-[var(--danger-ink)] transition-opacity hover:opacity-90"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hapus Semua Data</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
